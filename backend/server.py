from fastapi import FastAPI, APIRouter, UploadFile, File, HTTPException, Form
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import aiofiles
import json

# Import agent and tools
from agent.react_agent import ReActAgent
from tools.disease_classifier import DiseaseClassifierTool
from tools.segmentation import SegmentationTool
from tools.vqa import VisualQATool
from tools.report_generator import ReportGeneratorTool
from services.translation_service import TranslationService
from services.speech_service import SpeechService

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Initialize services
EMERGENT_KEY = os.environ.get('EMERGENT_LLM_KEY')
GOOGLE_TRANSLATE_KEY = os.environ.get('GOOGLE_CLOUD_TRANSLATE_API_KEY')

translation_service = TranslationService(GOOGLE_TRANSLATE_KEY)
speech_service = SpeechService(EMERGENT_KEY)

# Create upload directories
UPLOAD_DIR = Path("/tmp/xray_uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

# Create the main app
app = FastAPI(title="Medical AI Agent API")
api_router = APIRouter(prefix="/api")

# Models
class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    role: str  # user, assistant, system
    content: str
    language: str = "en"
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AnalysisRequest(BaseModel):
    session_id: str
    query: str
    language: str = "en"
    image_id: Optional[str] = None

class AnalysisResponse(BaseModel):
    session_id: str
    answer: str
    reasoning_history: List[Dict[str, Any]]
    iterations: int
    language: str

class TranscribeRequest(BaseModel):
    language: str = "en"

class ImageUploadResponse(BaseModel):
    image_id: str
    filename: str
    path: str

# Routes
@api_router.get("/")
async def root():
    return {"message": "Medical AI Agent API", "version": "1.0.0"}

@api_router.post("/upload-xray", response_model=ImageUploadResponse)
async def upload_xray(file: UploadFile = File(...)):
    """Upload chest X-ray image"""
    if not file.content_type.startswith('image/'):
        raise HTTPException(400, "File must be an image")
    
    # Generate unique ID
    image_id = str(uuid.uuid4())
    file_ext = file.filename.split('.')[-1]
    filename = f"{image_id}.{file_ext}"
    file_path = UPLOAD_DIR / filename
    
    # Save file
    async with aiofiles.open(file_path, 'wb') as f:
        content = await file.read()
        await f.write(content)
    
    # Store metadata in DB
    await db.xray_images.insert_one({
        "image_id": image_id,
        "filename": file.filename,
        "path": str(file_path),
        "uploaded_at": datetime.now(timezone.utc).isoformat()
    })
    
    return ImageUploadResponse(
        image_id=image_id,
        filename=file.filename,
        path=str(file_path)
    )

@api_router.get("/xray/{image_id}")
async def get_xray(image_id: str):
    """Retrieve X-ray image"""
    image = await db.xray_images.find_one({"image_id": image_id}, {"_id": 0})
    if not image:
        raise HTTPException(404, "Image not found")
    
    file_path = Path(image["path"])
    if not file_path.exists():
        raise HTTPException(404, "Image file not found")
    
    return FileResponse(file_path)

@api_router.post("/analyze", response_model=AnalysisResponse)
async def analyze_xray(request: AnalysisRequest):
    """Analyze X-ray using ReAct agent"""
    
    # Get image path if provided
    image_path = None
    if request.image_id:
        image = await db.xray_images.find_one({"image_id": request.image_id}, {"_id": 0})
        if image:
            image_path = image["path"]
    
    # Translate query to English if needed
    query_en = request.query
    if request.language != "en":
        query_en = await translation_service.translate(
            request.query, 
            target_lang="en", 
            source_lang=request.language
        )
    
    # Initialize agent with tools
    tools = [
        DiseaseClassifierTool(),
        SegmentationTool(),
        VisualQATool(EMERGENT_KEY),
        ReportGeneratorTool(EMERGENT_KEY)
    ]
    
    agent = ReActAgent(
        tools=tools,
        api_key=EMERGENT_KEY,
        session_id=request.session_id
    )
    
    # Run agent
    result = await agent.run(query_en, image_path=image_path)
    
    # Translate answer back to user's language
    answer = result["answer"]
    if request.language != "en":
        answer = await translation_service.translate(
            answer,
            target_lang=request.language,
            source_lang="en"
        )
    
    # Save to chat history
    user_msg = ChatMessage(
        session_id=request.session_id,
        role="user",
        content=request.query,
        language=request.language
    )
    assistant_msg = ChatMessage(
        session_id=request.session_id,
        role="assistant",
        content=answer,
        language=request.language
    )
    
    await db.chat_messages.insert_many([
        {**user_msg.model_dump(), "timestamp": user_msg.timestamp.isoformat()},
        {**assistant_msg.model_dump(), "timestamp": assistant_msg.timestamp.isoformat()}
    ])
    
    return AnalysisResponse(
        session_id=request.session_id,
        answer=answer,
        reasoning_history=result["reasoning_history"],
        iterations=result["iterations"],
        language=request.language
    )

@api_router.get("/chat-history/{session_id}")
async def get_chat_history(session_id: str):
    """Get chat history for a session"""
    messages = await db.chat_messages.find(
        {"session_id": session_id},
        {"_id": 0}
    ).sort("timestamp", 1).to_list(1000)
    
    return {"messages": messages}

@api_router.post("/transcribe-audio")
async def transcribe_audio(
    file: UploadFile = File(...),
    language: str = Form("en")
):
    """Transcribe audio to text using Whisper"""
    if not file.content_type.startswith('audio/'):
        raise HTTPException(400, "File must be audio")
    
    # Save audio file
    audio_data = await file.read()
    filename = f"{uuid.uuid4()}.{file.filename.split('.')[-1]}"
    audio_path = await speech_service.save_audio(audio_data, filename)
    
    # Transcribe
    try:
        text = await speech_service.transcribe(audio_path, language=language)
        return {"text": text, "language": language}
    except Exception as e:
        raise HTTPException(500, f"Transcription failed: {str(e)}")

@api_router.get("/languages")
async def get_supported_languages():
    """Get supported languages"""
    return {"languages": TranslationService.SUPPORTED_LANGUAGES}

@api_router.get("/sessions")
async def get_sessions():
    """Get all chat sessions"""
    sessions = await db.chat_messages.aggregate([
        {"$group": {
            "_id": "$session_id",
            "last_message": {"$last": "$timestamp"},
            "message_count": {"$sum": 1}
        }},
        {"$sort": {"last_message": -1}}
    ]).to_list(100)
    
    return {"sessions": sessions}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()