import logging
from typing import Optional
from google import genai
from .config import get_gemini_api_key, get_gemini_model

logger = logging.getLogger(__name__)


class AIClient:
    def __init__(self, api_key: Optional[str] = None, model_name: Optional[str] = None):
        self.api_key = api_key or get_gemini_api_key()
        self.model_name = model_name or get_gemini_model()
        self._client = None

        if not self.api_key:
            logger.warning("No Gemini API key found; AI calls will likely fail.")

        try:
            self._client = genai.Client(api_key=self.api_key)
        except Exception as exc:
            logger.exception("Failed to configure Gemini client: %s", exc)

    @property
    def _model(self):
        # kept for startup.py (_ai_client._model checks)
        return self._client

    def generate_content(self, prompt: str) -> str:
        if not self._client:
            raise RuntimeError("Gemini client not configured")
        try:
            response = self._client.models.generate_content(
                model=self.model_name, contents=prompt
            )
            return (response.text or "").strip()
        except Exception:
            logger.exception("AI generation failed")
            raise

    def chat(self, system_prompt: str, user_prompt: str) -> str:
        prompt = f"{system_prompt}\n\n{user_prompt}"
        return self.generate_content(prompt)


def init_client(api_key: Optional[str] = None, model_name: Optional[str] = None) -> "AIClient":
    return AIClient(api_key=api_key, model_name=model_name)