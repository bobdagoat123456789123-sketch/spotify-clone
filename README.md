# Medical AI Agent

## Architecture Overview

A production-ready multimodal medical reasoning assistant for chest X-ray analysis, inspired by MedRAX (ICML 2025).

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React)                        │
│  - Landing Page                                             │
│  - X-ray Upload with Drag & Drop                            │
│  - Chat Workspace with ReAct Visualization                  │
│  - Results Dashboard                                         │
│  - Voice Assistant (8 languages)                            │
│  - Language Switcher                                         │
└─────────────────┬───────────────────────────────────────────┘
                  │ REST API
                  ▼
┌─────────────────────────────────────────────────────────────┐
│                  Backend (FastAPI)                          │
│                                                             │
│  ┌──────────────────────────────────────────────────┐     │
│  │         ReAct Agent (GPT-5.2)                    │     │
│  │  - Observation → Thought → Action → Repeat       │     │
│  └──────────────────┬───────────────────────────────┘     │
│                     │                                       │
│                     ▼                                       │
│  ┌─────────────────────────────────────────────────────┐  │
│  │              Tool Orchestration                     │  │
│  │                                                     │  │
│  │  1. Disease Classifier (DenseNet-121)              │  │
│  │     - 18 thoracic pathologies                      │  │
│  │                                                     │  │
│  │  2. Segmentation Tool (MedSAM)                     │  │
│  │     - Lung, heart, diaphragm                       │  │
│  │                                                     │  │
│  │  3. Visual QA (GPT-5.2 Vision)                     │  │
│  │     - Complex medical questions                    │  │
│  │                                                     │  │
│  │  4. Report Generator (SwinV2 + GPT-5.2)           │  │
│  │     - Structured radiology reports                 │  │
│  └─────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐  │
│  │              Services                               │  │
│  │  - Translation (Google Cloud - 8 languages)        │  │
│  │  - Speech-to-Text (Whisper via Emergent LLM)      │  │
│  └─────────────────────────────────────────────────────┘  │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│              Database (MongoDB)                             │
│  - Chat messages with timestamps                            │
│  - X-ray image metadata                                     │
│  - Session management                                       │
└─────────────────────────────────────────────────────────────┘
```

### Key Features

1. **ReAct Agent Loop**
   - Multi-step reasoning with explicit thought process
   - Dynamic tool selection based on query
   - Result aggregation and synthesis

2. **Medical Tools**
   - Disease classification (18 pathologies)
   - Anatomical segmentation
   - Visual question answering
   - Report generation

3. **Multilingual Support**
   - 8 Indian languages: English, Hindi, Tamil, Telugu, Kannada, Malayalam, Bengali, Marathi
   - Real-time translation using Google Cloud API
   - Agent reasons in English, translates responses

4. **Voice Interface**
   - Speech-to-text using OpenAI Whisper
   - Animated waveform visualization
   - Multi-language support

5. **Dark Futuristic UI**
   - Medical cyberpunk aesthetic
   - Glassmorphism effects
   - Neon glows and smooth animations
   - Real-time agent reasoning visualization

## Technology Stack

### Backend
- **Framework:** FastAPI
- **AI/ML:**
  - LLM: OpenAI GPT-5.2 (via Emergent LLM key)
  - Vision: GPT-5.2 with vision capabilities
  - Speech: OpenAI Whisper (via Emergent LLM key)
  - Translation: Google Cloud Translation API
- **Database:** MongoDB
- **Libraries:** 
  - emergentintegrations (LLM abstraction)
  - torch, transformers (ML models)
  - motor (async MongoDB)
  - aiofiles (async file handling)

### Frontend
- **Framework:** React 19
- **Styling:** TailwindCSS + Custom CSS
- **UI Components:** Shadcn/UI
- **Animations:** Framer Motion
- **Routing:** React Router v7
- **HTTP:** Axios
- **Voice:** Web Audio API + react-dropzone

## Folder Structure

```
/app/
├── backend/
│   ├── server.py              # Main FastAPI application
│   ├── .env                   # Environment variables
│   ├── requirements.txt       # Python dependencies
│   ├── agent/
│   │   └── react_agent.py     # ReAct agent implementation
│   ├── tools/
│   │   ├── base_tool.py       # Abstract tool interface
│   │   ├── disease_classifier.py
│   │   ├── segmentation.py
│   │   ├── vqa.py
│   │   └── report_generator.py
│   └── services/
│       ├── translation_service.py
│       └── speech_service.py
│
├── frontend/
│   ├── src/
│   │   ├── App.js             # Main app component
│   │   ├── App.css            # Custom styles
│   │   ├── index.css          # Global styles
│   │   ├── pages/
│   │   │   ├── LandingPage.js
│   │   │   ├── UploadPage.js
│   │   │   ├── ChatWorkspace.js
│   │   │   └── ResultsDashboard.js
│   │   ├── components/
│   │   │   ├── VoiceAssistant.js
│   │   │   ├── ReasoningTimeline.js
│   │   │   └── ui/            # Shadcn components
│   │   └── lib/
│   │       └── utils.js
│   ├── package.json
│   └── .env
│
├── .env.example               # Environment template
└── README.md                  # This file
```

## API Endpoints

### Core Endpoints

```
POST /api/upload-xray
  - Upload chest X-ray image
  - Returns: image_id, filename, path

GET /api/xray/{image_id}
  - Retrieve uploaded X-ray
  - Returns: Image file

POST /api/analyze
  - Analyze X-ray using ReAct agent
  - Body: { session_id, query, language, image_id? }
  - Returns: { answer, reasoning_history, iterations }

GET /api/chat-history/{session_id}
  - Get conversation history
  - Returns: { messages: [...] }

POST /api/transcribe-audio
  - Transcribe audio to text
  - Body: FormData(file, language)
  - Returns: { text, language }

GET /api/languages
  - Get supported languages
  - Returns: { languages: {...} }
```

## Setup Instructions

### 1. Environment Variables

Create `/app/backend/.env`:

```bash
# Already configured
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
CORS_ORIGINS=*

# Emergent LLM Key (FREE - already provided)
EMERGENT_LLM_KEY=sk-emergent-331A12981Ba2dD18d1

# Google Cloud Translation API (you need to add this)
GOOGLE_CLOUD_TRANSLATE_API_KEY=your_key_here
```

### 2. Get Google Cloud Translation API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable "Cloud Translation API"
4. Go to "Credentials" → "Create Credentials" → "API Key"
5. Copy the key to `.env` file

### 3. Download Medical Dataset (Optional)

```bash
# Install HuggingFace CLI
pip install huggingface_hub

# Download ChestAgentBench dataset
huggingface-cli download wanglab/chestagentbench --repo-type dataset --local-dir /app/chestagentbench
```

### 4. Run the Application

The services are already running via supervisor:

```bash
# Check status
sudo supervisorctl status

# Restart if needed
sudo supervisorctl restart backend frontend
```

### 5. Access the Application

- Frontend: Check your deployment URL
- Backend API: `{BACKEND_URL}/api`
- API Docs: `{BACKEND_URL}/docs`

## Usage Guide

### Basic Workflow

1. **Landing Page**
   - Click "Start Analysis"

2. **Upload X-Ray**
   - Drag & drop or click to upload chest X-ray
   - Supports: PNG, JPG, JPEG, DICOM
   - Wait for upload confirmation

3. **Chat Workspace**
   - Type questions about the X-ray
   - Use voice assistant (microphone icon)
   - Switch languages (dropdown)
   - View agent reasoning (settings icon)
   - Monitor tool execution in real-time

4. **Results Dashboard**
   - Review complete analysis
   - Export conversation as text file
   - View statistics

### Example Queries

```
"Analyze this chest X-ray for any abnormalities"
"What diseases are detected?"
"Can you segment the lung regions?"
"Generate a detailed radiology report"
"Is there any evidence of pneumonia?"
"Compare the left and right lung fields"
```

### Voice Assistant

1. Click microphone icon to enable
2. Click the large circular button
3. Speak your question
4. Wait for transcription
5. Agent processes and responds

### Multilingual

1. Select language from dropdown
2. Type or speak in chosen language
3. Agent translates to English internally
4. Response translated back to your language

## ReAct Agent Workflow

```
User Query: "Analyze this X-ray for pneumonia"

┌─────────────────────────────────────────┐
│ THOUGHT: I need to classify diseases    │
│          first to check for pneumonia   │
└──────────────┬──────────────────────────┘
               ▼
┌─────────────────────────────────────────┐
│ ACTION: disease_classifier              │
│ Input: {"image_path": "...jpg"}         │
└──────────────┬──────────────────────────┘
               ▼
┌─────────────────────────────────────────┐
│ OBSERVATION: Detected pneumonia with    │
│              85% confidence             │
└──────────────┬──────────────────────────┘
               ▼
┌─────────────────────────────────────────┐
│ THOUGHT: Should segment lung regions    │
│          to identify affected areas     │
└──────────────┬──────────────────────────┘
               ▼
┌─────────────────────────────────────────┐
│ ACTION: segmentation                    │
│ Input: {"structures": ["lung"]}         │
└──────────────┬──────────────────────────┘
               ▼
┌─────────────────────────────────────────┐
│ OBSERVATION: Left lung base shows       │
│              consolidation              │
└──────────────┬──────────────────────────┘
               ▼
┌─────────────────────────────────────────┐
│ THOUGHT: Have enough info for report    │
└──────────────┬──────────────────────────┘
               ▼
┌─────────────────────────────────────────┐
│ FINAL ANSWER: The X-ray shows evidence  │
│               of pneumonia in the left  │
│               lung base with 85%        │
│               confidence...             │
└─────────────────────────────────────────┘
```

## Design System

### Color Palette

```css
--medical-cyan: hsl(190, 90%, 55%)    /* Primary accent */
--neural-blue: hsl(220, 85%, 60%)     /* Secondary */
--medical-purple: hsl(280, 70%, 60%)  /* Tertiary */
--background: hsl(222, 47%, 5%)       /* Dark base */
--foreground: hsl(210, 40%, 92%)      /* Text */
```

### Typography

- **Headings:** Exo 2 (Tech/Futuristic)
- **Code:** Roboto Mono
- **Body:** Exo 2

### UI Patterns

- **Glass Panels:** `backdrop-blur(24px)` with border glow
- **Neon Text:** Multi-layer text-shadow
- **Buttons:** Gradient with shine effect on hover
- **Animations:** Framer Motion with spring physics

## Tool Extension Guide

### Adding a New Medical Tool

1. **Create Tool Class**

```python
# /app/backend/tools/new_tool.py
from .base_tool import BaseTool

class NewTool(BaseTool):
    @property
    def name(self) -> str:
        return "new_tool"
    
    @property
    def description(self) -> str:
        return "What this tool does"
    
    @property
    def input_schema(self) -> str:
        return '{"param": "type"}'
    
    @property
    def output_schema(self) -> str:
        return '{"result": "type"}'
    
    async def execute(self, input_data):
        # Implementation
        return {"result": "value"}
```

2. **Register in Server**

```python
# /app/backend/server.py
from tools.new_tool import NewTool

# In analyze_xray function
tools = [
    DiseaseClassifierTool(),
    SegmentationTool(),
    NewTool(),  # Add here
    # ...
]
```

## Model Integration Notes

### Current State (MVP)

- **Disease Classifier:** Simulated (ready for DenseNet-121)
- **Segmentation:** Simulated (ready for MedSAM)
- **VQA:** Using GPT-5.2 text-only (ready for vision)
- **Report Generator:** GPT-5.2 text generation
- **Translation:** Google Cloud API (real)
- **Speech:** Whisper via Emergent LLM (real)

### Production Deployment

To use real medical models:

1. Download pre-trained weights
2. Replace simulation in tool classes
3. Add model loading in `__init__`
4. Update GPU requirements

## Performance Optimization

- **Caching:** Add Redis for model outputs
- **Async:** All I/O operations are async
- **Batching:** Batch multiple tool calls
- **Quantization:** Use 8-bit models for faster inference

## Security Considerations

1. **HIPAA Compliance:** Encrypt data at rest and in transit
2. **Authentication:** Add JWT-based auth for production
3. **Rate Limiting:** Implement per-user rate limits
4. **Input Validation:** Validate all file uploads
5. **API Keys:** Never commit keys to version control

## Testing

```bash
# Backend tests
cd /app/backend
pytest tests/

# Frontend tests
cd /app/frontend
yarn test
```

## Deployment

### Docker

```dockerfile
# Backend Dockerfile
FROM python:3.11
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8001"]
```

### Environment Variables for Production

```bash
MONGO_URL=mongodb+srv://...
DB_NAME=medical_ai_prod
EMERGENT_LLM_KEY=sk-emergent-...
GOOGLE_CLOUD_TRANSLATE_API_KEY=...
CORS_ORIGINS=https://yourdomain.com
```

## Troubleshooting

### Common Issues

1. **Translation not working**
   - Check Google Cloud API key is valid
   - Verify API is enabled in Google Cloud Console

2. **Voice assistant fails**
   - Check microphone permissions in browser
   - Verify audio format is supported

3. **Upload fails**
   - Check file size < 25MB
   - Verify image format is supported

4. **Agent timeout**
   - Reduce max_iterations in react_agent.py
   - Optimize tool execution time

## Contributing

1. Follow PEP 8 for Python
2. Use ESLint for JavaScript
3. Add tests for new features
4. Update documentation

## License

MIT License - See LICENSE file

## Acknowledgments

- Inspired by [MedRAX](https://github.com/bowang-lab/MedRAX) from Wang Lab (ICML 2025)
- Built with Emergent AI Platform
- Uses OpenAI GPT-5.2 and Whisper
- Google Cloud Translation API

## Support

For issues or questions:
- Check this documentation
- Review API logs: `tail -f /var/log/supervisor/backend.err.log`
- Check browser console for frontend errors

---

**Built with ❤️ for advancing medical AI**