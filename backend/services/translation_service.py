from google.cloud import translate_v2 as translate
import os
from typing import Dict

class TranslationService:
    """Handles multilingual translation for 8 Indian languages"""
    
    SUPPORTED_LANGUAGES = {
        "en": "English",
        "hi": "Hindi",
        "ta": "Tamil",
        "te": "Telugu",
        "kn": "Kannada",
        "ml": "Malayalam",
        "bn": "Bengali",
        "mr": "Marathi"
    }
    
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.client = None
        if api_key and api_key != "your_google_translate_api_key_here":
            self.client = translate.Client(
                credentials=self._get_credentials()
            )
    
    def _get_credentials(self):
        """Setup Google Cloud credentials"""
        # For local dev, set GOOGLE_APPLICATION_CREDENTIALS env var
        # Or pass API key directly
        return None
    
    async def translate(self, text: str, target_lang: str, source_lang: str = "en") -> str:
        """Translate text between languages"""
        if not self.client:
            # Return original if no API key configured
            return text
        
        if source_lang == target_lang:
            return text
        
        try:
            result = self.client.translate(
                text,
                target_language=target_lang,
                source_language=source_lang
            )
            return result["translatedText"]
        except Exception as e:
            print(f"Translation error: {e}")
            return text
    
    async def detect_language(self, text: str) -> str:
        """Detect language of text"""
        if not self.client:
            return "en"
        
        try:
            result = self.client.detect_language(text)
            return result["language"]
        except:
            return "en"