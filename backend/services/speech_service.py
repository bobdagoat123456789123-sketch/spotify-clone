from emergentintegrations.llm.openai import OpenAISpeechToText
import os
import aiofiles
from pathlib import Path

class SpeechService:
    """Handles speech-to-text using OpenAI Whisper"""
    
    def __init__(self, api_key: str):
        self.stt = OpenAISpeechToText(api_key=api_key)
        self.upload_dir = Path("/tmp/audio_uploads")
        self.upload_dir.mkdir(exist_ok=True)
    
    async def transcribe(self, audio_file_path: str, language: str = "en") -> str:
        """Transcribe audio file to text"""
        try:
            with open(audio_file_path, "rb") as audio_file:
                response = await self.stt.transcribe(
                    file=audio_file,
                    model="whisper-1",
                    response_format="text",
                    language=language
                )
            return response.text
        except Exception as e:
            raise Exception(f"Transcription failed: {str(e)}")
    
    async def save_audio(self, audio_data: bytes, filename: str) -> str:
        """Save uploaded audio file"""
        file_path = self.upload_dir / filename
        async with aiofiles.open(file_path, 'wb') as f:
            await f.write(audio_data)
        return str(file_path)