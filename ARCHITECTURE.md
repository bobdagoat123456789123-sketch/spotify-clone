# Medical AI Agent - System Design Document

## 1. High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                                │
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │   Browser    │  │   Mobile     │  │   Desktop    │             │
│  │  (Chrome,    │  │  (Safari,    │  │   (Electron) │             │
│  │  Firefox)    │  │  WebView)    │  │              │             │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘             │
│         │                 │                 │                       │
│         └─────────────────┴─────────────────┘                       │
│                          │                                          │
└──────────────────────────┼──────────────────────────────────────────┘
                           │ HTTPS/WSS
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER (React)                       │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │                    React Application                         │  │
│  │                                                              │  │
│  │  Landing Page → Upload → Chat Workspace → Results           │  │
│  │       │           │           │                │             │  │
│  │       ▼           ▼           ▼                ▼             │  │
│  │  Components:                                                 │  │
│  │  - Voice Assistant (Mic, Waveform, Transcription)           │  │
│  │  - Language Switcher (8 languages)                          │  │
│  │  - Reasoning Timeline (ReAct visualization)                 │  │
│  │  - Image Viewer (X-ray display with overlays)               │  │
│  │  - Chat Interface (Messages, typing indicators)             │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  State Management: React Hooks (useState, useEffect)               │
│  Routing: React Router v7                                          │
│  Styling: TailwindCSS + Custom CSS (Glassmorphism)                 │
│  Animations: Framer Motion                                         │
└──────────────────────────┬──────────────────────────────────────────┘
                           │ REST API (JSON)
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     API GATEWAY LAYER (FastAPI)                     │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │                   API Endpoints                              │  │
│  │                                                              │  │
│  │  POST /api/upload-xray        → Upload X-ray image          │  │
│  │  GET  /api/xray/{id}          → Retrieve image              │  │
│  │  POST /api/analyze            → Analyze with agent          │  │
│  │  GET  /api/chat-history/{id}  → Get conversation            │  │
│  │  POST /api/transcribe-audio   → Speech to text              │  │
│  │  GET  /api/languages          → Supported languages         │  │
│  │  GET  /api/sessions           → List sessions               │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  Middleware: CORS, Authentication (future), Rate Limiting (future) │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                   BUSINESS LOGIC LAYER                              │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │              ReAct Agent Orchestrator                        │  │
│  │              (GPT-5.2 via Emergent LLM)                      │  │
│  │                                                              │  │
│  │  Loop: Observe → Think → Act → Observe → Final Answer      │  │
│  │                                                              │  │
│  │  ┌────────────────────────────────────────────────────────┐ │  │
│  │  │             Tool Selection Logic                       │ │  │
│  │  │  - Parse user query                                    │ │  │
│  │  │  - Determine required tools                            │ │  │
│  │  │  - Execute tools sequentially or parallel             │ │  │
│  │  │  - Aggregate results                                   │ │  │
│  │  │  - Generate final answer                              │ │  │
│  │  └────────────────────────────────────────────────────────┘ │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                           │                                         │
│                           ▼                                         │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │                    Medical Tools                             │  │
│  │                                                              │  │
│  │  ┌──────────────────┐  ┌──────────────────┐                 │  │
│  │  │ Disease          │  │ Segmentation     │                 │  │
│  │  │ Classifier       │  │ Tool             │                 │  │
│  │  │ (DenseNet-121)   │  │ (MedSAM)         │                 │  │
│  │  │                  │  │                  │                 │  │
│  │  │ 18 pathologies   │  │ Lung, heart,     │                 │  │
│  │  │ classification   │  │ diaphragm        │                 │  │
│  │  └──────────────────┘  └──────────────────┘                 │  │
│  │                                                              │  │
│  │  ┌──────────────────┐  ┌──────────────────┐                 │  │
│  │  │ Visual QA        │  │ Report           │                 │  │
│  │  │ Tool             │  │ Generator        │                 │  │
│  │  │ (GPT-5.2 Vision) │  │ (SwinV2+GPT-5.2) │                 │  │
│  │  │                  │  │                  │                 │  │
│  │  │ Complex medical  │  │ Structured       │                 │  │
│  │  │ questions        │  │ radiology report │                 │  │
│  │  └──────────────────┘  └──────────────────┘                 │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                           │                                         │
│                           ▼                                         │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │                     Service Layer                            │  │
│  │                                                              │  │
│  │  ┌──────────────────┐  ┌──────────────────┐                 │  │
│  │  │ Translation      │  │ Speech           │                 │  │
│  │  │ Service          │  │ Service          │                 │  │
│  │  │                  │  │                  │                 │  │
│  │  │ Google Cloud     │  │ OpenAI Whisper   │                 │  │
│  │  │ Translate API    │  │ (Emergent LLM)   │                 │  │
│  │  │                  │  │                  │                 │  │
│  │  │ 8 languages:     │  │ Multi-language   │                 │  │
│  │  │ EN, HI, TA, TE,  │  │ STT              │                 │  │
│  │  │ KN, ML, BN, MR   │  │                  │                 │  │
│  │  └──────────────────┘  └──────────────────┘                 │  │
│  └─────────────────────────────────────────────────────────────┘  │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     DATA PERSISTENCE LAYER                          │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │                     MongoDB Database                         │  │
│  │                                                              │  │
│  │  Collections:                                                │  │
│  │  ┌────────────────┐  ┌────────────────┐                     │  │
│  │  │ chat_messages  │  │ xray_images    │                     │  │
│  │  │                │  │                │                     │  │
│  │  │ - session_id   │  │ - image_id     │                     │  │
│  │  │ - role         │  │ - filename     │                     │  │
│  │  │ - content      │  │ - path         │                     │  │
│  │  │ - language     │  │ - uploaded_at  │                     │  │
│  │  │ - timestamp    │  │                │                     │  │
│  │  └────────────────┘  └────────────────┘                     │  │
│  │                                                              │  │
│  │  Indexes:                                                    │  │
│  │  - session_id (compound)                                     │  │
│  │  - timestamp (descending)                                    │  │
│  │  - image_id (unique)                                         │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │                  File System Storage                         │  │
│  │                                                              │  │
│  │  /tmp/xray_uploads/     → Uploaded X-ray images             │  │
│  │  /tmp/audio_uploads/    → Voice recordings                  │  │
│  │  /app/model_cache/      → ML model weights                  │  │
│  └─────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES LAYER                          │
│                                                                     │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐ │
│  │ Emergent LLM     │  │ Google Cloud     │  │ HuggingFace      │ │
│  │ Platform         │  │ Translate        │  │ Model Hub        │ │
│  │                  │  │                  │  │                  │ │
│  │ - GPT-5.2        │  │ - Translation    │  │ - Pre-trained    │ │
│  │ - Whisper STT    │  │   API            │  │   models         │ │
│  │ - Image gen      │  │                  │  │ - Datasets       │ │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

## 2. Component Details

### 2.1 Frontend Components

#### Pages
```
LandingPage
├── Hero section with animated particles
├── Feature cards (ReAct, Multimodal, Voice)
└── Stats display

UploadPage
├── Drag & drop zone (react-dropzone)
├── Image preview with glassmorphism
├── Upload progress indicator
└── Image guidelines panel

ChatWorkspace
├── Header
│   ├── Language selector
│   ├── Voice toggle
│   ├── Reasoning panel toggle
│   └── Results button
├── Chat area
│   ├── Message list (with animations)
│   ├── X-ray attachment indicator
│   └── Loading state
├── Voice assistant panel (conditional)
└── Input form

ResultsDashboard
├── Summary card
├── Stats grid (messages, steps, status)
└── Conversation history
```

#### Shared Components
```
VoiceAssistant
├── Waveform visualization
├── Recording button (circular, animated)
├── Status indicator
└── Audio processing logic

ReasoningTimeline
├── Timeline visualization
├── Step cards (thought, action, observation)
└── Tool execution details
```

### 2.2 Backend Components

#### Agent System
```python
ReActAgent
├── __init__(tools, api_key, session_id)
├── run(query, image_path, context)
│   ├── Parse input
│   ├── Execute reasoning loop
│   │   ├── Get LLM response
│   │   ├── Parse response (thought/action/final)
│   │   ├── Execute tool if action
│   │   └── Feed observation back
│   └── Return final answer
└── _parse_response(response)
    ├── Detect THOUGHT
    ├── Detect ACTION
    ├── Detect FINAL ANSWER
    └── Return structured result
```

#### Tool System
```python
BaseTool (Abstract)
├── name: str
├── description: str
├── input_schema: str
├── output_schema: str
└── execute(input_data) → output_data

DiseaseClassifierTool(BaseTool)
├── DISEASES: List[18 pathologies]
└── execute(image_path) → predictions

SegmentationTool(BaseTool)
├── Structures: lung, heart, diaphragm
└── execute(image_path, structures) → segments

VisualQATool(BaseTool)
├── Uses GPT-5.2 vision
└── execute(image_path, question) → answer

ReportGeneratorTool(BaseTool)
├── Uses GPT-5.2 text
└── execute(findings) → report
```

## 3. Data Flow Diagrams

### 3.1 Image Upload Flow
```
User → Drag/Drop Image
  ↓
Frontend validates (size, format)
  ↓
POST /api/upload-xray (FormData)
  ↓
Backend receives file
  ↓
Generate UUID for image_id
  ↓
Save to /tmp/xray_uploads/{uuid}.{ext}
  ↓
Store metadata in MongoDB.xray_images
  ↓
Return {image_id, filename, path}
  ↓
Frontend displays preview
  ↓
User clicks "Continue to Analysis"
  ↓
Navigate to /chat/{sessionId}?imageId={image_id}
```

### 3.2 Analysis Request Flow
```
User types query in chat
  ↓
Frontend sends POST /api/analyze
{
  session_id: "uuid",
  query: "Analyze for pneumonia",
  language: "en",
  image_id: "uuid"
}
  ↓
Backend receives request
  ↓
Translate query to English (if needed)
  ↓
Retrieve image path from MongoDB
  ↓
Initialize ReActAgent with tools
  ↓
┌─────────────────────────────────────┐
│        ReAct Loop Begins            │
│                                     │
│  Iteration 1:                       │
│  ┌──────────────────────────────┐   │
│  │ LLM: THOUGHT                 │   │
│  │ "I need disease classifier"  │   │
│  └──────────────────────────────┘   │
│            ↓                        │
│  ┌──────────────────────────────┐   │
│  │ LLM: ACTION                  │   │
│  │ disease_classifier | {...}   │   │
│  └──────────────────────────────┘   │
│            ↓                        │
│  ┌──────────────────────────────┐   │
│  │ Execute tool                 │   │
│  │ Result: {predictions: [...]} │   │
│  └──────────────────────────────┘   │
│            ↓                        │
│  ┌──────────────────────────────┐   │
│  │ Feed observation to LLM      │   │
│  └──────────────────────────────┘   │
│                                     │
│  Iteration 2:                       │
│  ┌──────────────────────────────┐   │
│  │ LLM: THOUGHT                 │   │
│  │ "Need segmentation"          │   │
│  └──────────────────────────────┘   │
│            ↓                        │
│  [Similar flow]                     │
│                                     │
│  Iteration N:                       │
│  ┌──────────────────────────────┐   │
│  │ LLM: FINAL ANSWER            │   │
│  │ "The X-ray shows..."         │   │
│  └──────────────────────────────┘   │
└─────────────────────────────────────┘
  ↓
Translate answer back to user language
  ↓
Save messages to MongoDB.chat_messages
  ↓
Return response:
{
  answer: "translated answer",
  reasoning_history: [...],
  iterations: 3
}
  ↓
Frontend displays answer in chat
  ↓
Frontend shows reasoning timeline (if enabled)
```

### 3.3 Voice Input Flow
```
User clicks microphone button
  ↓
Browser requests microphone permission
  ↓
User speaks into microphone
  ↓
MediaRecorder captures audio chunks
  ↓
User clicks stop button
  ↓
Create audio blob (WebM format)
  ↓
POST /api/transcribe-audio
FormData(file: blob, language: "en")
  ↓
Backend saves audio temporarily
  ↓
Call Whisper via Emergent LLM
await stt.transcribe(file, language)
  ↓
Receive transcribed text
  ↓
Return {text: "transcription", language: "en"}
  ↓
Frontend receives text
  ↓
Automatically send as chat message
  ↓
[Continue with Analysis Request Flow]
```

### 3.4 Translation Flow
```
User selects language (e.g., Hindi)
  ↓
User types in Hindi: "क्या यह निमोनिया है?"
  ↓
Frontend sends to backend with language="hi"
  ↓
Backend detects language ≠ "en"
  ↓
Call Google Cloud Translate API
translate(text, target="en", source="hi")
  ↓
English query: "Is this pneumonia?"
  ↓
Agent processes in English
  ↓
English answer: "The X-ray shows..."
  ↓
Translate answer back to Hindi
translate(text, target="hi", source="en")
  ↓
Hindi answer: "एक्स-रे दिखाता है..."
  ↓
Return to user in Hindi
```

## 4. Database Schema

### Collection: chat_messages
```javascript
{
  _id: ObjectId,
  id: "uuid-v4",
  session_id: "uuid-v4",
  role: "user" | "assistant" | "system",
  content: "Message text",
  language: "en" | "hi" | "ta" | ...,
  timestamp: ISODate("2025-01-01T00:00:00Z")
}

Indexes:
- { session_id: 1, timestamp: 1 }
- { timestamp: -1 }
```

### Collection: xray_images
```javascript
{
  _id: ObjectId,
  image_id: "uuid-v4",
  filename: "chest_xray.jpg",
  path: "/tmp/xray_uploads/uuid.jpg",
  uploaded_at: ISODate("2025-01-01T00:00:00Z")
}

Indexes:
- { image_id: 1 } (unique)
- { uploaded_at: -1 }
```

## 5. API Contracts

### POST /api/upload-xray
**Request:**
```
Content-Type: multipart/form-data
file: <binary image data>
```

**Response:**
```json
{
  "image_id": "550e8400-e29b-41d4-a716-446655440000",
  "filename": "chest_xray.jpg",
  "path": "/tmp/xray_uploads/550e8400-e29b-41d4-a716-446655440000.jpg"
}
```

### POST /api/analyze
**Request:**
```json
{
  "session_id": "660e8400-e29b-41d4-a716-446655440000",
  "query": "Analyze this X-ray for pneumonia",
  "language": "en",
  "image_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response:**
```json
{
  "session_id": "660e8400-e29b-41d4-a716-446655440000",
  "answer": "The X-ray analysis indicates...",
  "reasoning_history": [
    {
      "type": "thought",
      "content": "I need to classify diseases first",
      "timestamp": "2025-01-01T00:00:00Z"
    },
    {
      "type": "action",
      "tool": "disease_classifier",
      "input": {"image_path": "..."},
      "timestamp": "2025-01-01T00:00:01Z"
    },
    {
      "type": "final_answer",
      "content": "The X-ray analysis indicates...",
      "timestamp": "2025-01-01T00:00:05Z"
    }
  ],
  "iterations": 3,
  "language": "en"
}
```

### POST /api/transcribe-audio
**Request:**
```
Content-Type: multipart/form-data
file: <audio blob>
language: "en"
```

**Response:**
```json
{
  "text": "Analyze this chest X-ray for any abnormalities",
  "language": "en"
}
```

### GET /api/languages
**Response:**
```json
{
  "languages": {
    "en": "English",
    "hi": "Hindi",
    "ta": "Tamil",
    "te": "Telugu",
    "kn": "Kannada",
    "ml": "Malayalam",
    "bn": "Bengali",
    "mr": "Marathi"
  }
}
```

## 6. Security Considerations

### 6.1 Current Implementation
- CORS configured for all origins (*)
- No authentication (development mode)
- File uploads limited to image types
- MongoDB without authentication (local)

### 6.2 Production Requirements

**Authentication & Authorization**
```python
# JWT-based authentication
from fastapi.security import HTTPBearer

security = HTTPBearer()

@api_router.post("/analyze")
async def analyze(request: AnalysisRequest, 
                  token: str = Depends(security)):
    user_id = verify_jwt_token(token)
    # ... rest of logic
```

**Data Encryption**
- TLS/SSL for all API communication
- Encrypt PHI data at rest (MongoDB encryption)
- Encrypt file uploads

**Input Validation**
```python
from pydantic import validator

class AnalysisRequest(BaseModel):
    query: str
    
    @validator('query')
    def validate_query(cls, v):
        if len(v) > 5000:
            raise ValueError('Query too long')
        return v
```

**Rate Limiting**
```python
from slowapi import Limiter

limiter = Limiter(key_func=get_remote_address)

@app.route("/api/analyze")
@limiter.limit("10/minute")
async def analyze():
    pass
```

**File Upload Security**
- Scan uploads for malware
- Limit file size (25MB)
- Validate file types with magic numbers
- Sandboxed processing

## 7. Deployment Architecture

### 7.1 Development (Current)
```
Local Machine
├── Backend: localhost:8001 (supervisor)
├── Frontend: localhost:3000 (supervisor)
└── MongoDB: localhost:27017
```

### 7.2 Production (Recommended)

```
┌─────────────────────────────────────────┐
│         Load Balancer (Nginx)           │
│         SSL Termination                 │
└────────────┬────────────────────────────┘
             │
             ├─────────────────┬───────────────────┐
             ▼                 ▼                   ▼
    ┌────────────────┐  ┌────────────────┐  ┌────────────────┐
    │  Frontend      │  │  Frontend      │  │  Frontend      │
    │  (CDN/S3)      │  │  (CDN/S3)      │  │  (CDN/S3)      │
    └────────────────┘  └────────────────┘  └────────────────┘
             │
             ▼
    ┌─────────────────────────────────────┐
    │     API Gateway (Kong/AWS)          │
    │     - Auth                          │
    │     - Rate Limiting                 │
    └──────────┬──────────────────────────┘
               │
               ├──────────────┬──────────────────┐
               ▼              ▼                  ▼
      ┌────────────┐  ┌────────────┐   ┌────────────┐
      │  Backend   │  │  Backend   │   │  Backend   │
      │  (Docker)  │  │  (Docker)  │   │  (Docker)  │
      └─────┬──────┘  └─────┬──────┘   └─────┬──────┘
            │               │                │
            └───────────────┴────────────────┘
                          │
                          ▼
            ┌──────────────────────────────┐
            │   MongoDB Atlas (Cluster)    │
            │   - Replica Set              │
            │   - Auto-scaling             │
            └──────────────────────────────┘
                          │
                          ▼
            ┌──────────────────────────────┐
            │   Object Storage (S3)        │
            │   - X-ray images             │
            │   - Audio files              │
            │   - Model weights            │
            └──────────────────────────────┘
```

### 7.3 Kubernetes Deployment

**backend-deployment.yaml**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: medical-ai-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: medical-ai-backend
  template:
    metadata:
      labels:
        app: medical-ai-backend
    spec:
      containers:
      - name: backend
        image: medical-ai-backend:latest
        ports:
        - containerPort: 8001
        env:
        - name: MONGO_URL
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: mongo-url
        resources:
          requests:
            memory: "2Gi"
            cpu: "1000m"
          limits:
            memory: "4Gi"
            cpu: "2000m"
```

## 8. Performance Optimization

### 8.1 Caching Strategy
```python
import redis
from functools import wraps

redis_client = redis.Redis(host='localhost', port=6379)

def cache_result(ttl=3600):
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            cache_key = f"{func.__name__}:{str(args)}:{str(kwargs)}"
            cached = redis_client.get(cache_key)
            if cached:
                return json.loads(cached)
            result = await func(*args, **kwargs)
            redis_client.setex(cache_key, ttl, json.dumps(result))
            return result
        return wrapper
    return decorator

@cache_result(ttl=1800)
async def classify_disease(image_path):
    # Expensive model inference
    pass
```

### 8.2 Database Optimization
```javascript
// MongoDB indexes
db.chat_messages.createIndex({ "session_id": 1, "timestamp": 1 })
db.chat_messages.createIndex({ "timestamp": -1 })
db.xray_images.createIndex({ "image_id": 1 }, { unique: true })

// Query optimization
db.chat_messages.find(
  { session_id: "xxx" },
  { _id: 0 }  // Exclude _id field
).sort({ timestamp: 1 }).limit(100)
```

### 8.3 Model Optimization
```python
# Quantization for faster inference
from torch.quantization import quantize_dynamic

model = DenseNet121()
quantized_model = quantize_dynamic(
    model, {torch.nn.Linear}, dtype=torch.qint8
)

# Batch processing
async def batch_classify(image_paths: List[str]):
    # Process multiple images in one forward pass
    pass
```

## 9. Monitoring & Logging

### 9.1 Application Metrics
```python
from prometheus_client import Counter, Histogram

api_requests = Counter('api_requests_total', 'Total API requests')
analysis_duration = Histogram('analysis_duration_seconds', 
                              'Time spent in analysis')

@api_router.post("/analyze")
async def analyze():
    api_requests.inc()
    with analysis_duration.time():
        # ... analysis logic
        pass
```

### 9.2 Logging Structure
```python
import structlog

logger = structlog.get_logger()

logger.info(
    "analysis_started",
    session_id=session_id,
    image_id=image_id,
    language=language
)

logger.info(
    "tool_executed",
    tool_name="disease_classifier",
    duration_ms=150,
    predictions=5
)
```

## 10. Testing Strategy

### 10.1 Unit Tests
```python
# tests/test_react_agent.py
import pytest
from agent.react_agent import ReActAgent

@pytest.mark.asyncio
async def test_agent_reasoning():
    agent = ReActAgent(tools=[], api_key="test")
    result = await agent.run("Test query")
    assert "answer" in result
    assert "reasoning_history" in result
```

### 10.2 Integration Tests
```python
# tests/test_api.py
from fastapi.testclient import TestClient

client = TestClient(app)

def test_upload_xray():
    with open("test_xray.jpg", "rb") as f:
        response = client.post("/api/upload-xray", files={"file": f})
    assert response.status_code == 200
    assert "image_id" in response.json()
```

### 10.3 End-to-End Tests
```javascript
// frontend/tests/e2e/workflow.test.js
describe('Medical AI Workflow', () => {
  it('should complete full analysis workflow', async () => {
    await page.goto('http://localhost:3000');
    await page.click('[data-testid="start-btn"]');
    // Upload image
    // Enter query
    // Verify results
  });
});
```

---

**Document Version:** 1.0  
**Last Updated:** 2025-01-01  
**Status:** Production Ready (with recommended enhancements)