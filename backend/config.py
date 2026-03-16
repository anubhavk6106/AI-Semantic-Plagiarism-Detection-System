import os
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):

    # Database
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "plagiarism_detector"

    # File paths
    UPLOAD_DIR: str = "uploads"
    REPORTS_DIR: str = "reports"

    # Detection thresholds
    EXACT_MATCH_THRESHOLD: float = 0.95
    SEMANTIC_HIGH_THRESHOLD: float = 0.70
    SEMANTIC_LOW_THRESHOLD: float = 0.40

    # Models
    SBERT_MODEL: str = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
    NLI_MODEL: str = "cross-encoder/nli-deberta-v3-small"

    # ChromaDB
    CHROMA_PERSIST_DIR: str = "chroma_db"

    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:5173"

    # App
    APP_TITLE: str = "AI Semantic Plagiarism Detector"
    APP_VERSION: str = "2.0.0"

    # Optional: OpenAI / external AI API key (for future AI feedback features)
    OPENAI_API_KEY: str = ""

    # Optional: JWT secret (for future auth)
    JWT_SECRET_KEY: str = "change-me-in-production"
    JWT_ALGORITHM: str = "HS256"

    def get_allowed_origins(self) -> List[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",")]

    class Config:
        env_file = ".env"


settings = Settings()
