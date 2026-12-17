import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Senior Placement Intelligence & Career Guidance System"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    SECRET_KEY: str = "placement_intelligence_super_secret_jwt_key_2026_change_in_prod"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7 # 7 days
    
    # SQLite default, supports postgresql://user:pass@host/dbname
    DATABASE_URL: str = "sqlite:///./placement_intelligence.db"
    
    # Allowed email domain for registration validation (Aditya Engineering College - aec.edu.in)
    DEFAULT_COLLEGE_DOMAIN: str = "aec.edu.in"
    
    UPLOAD_DIR: str = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "uploads", "resumes")

settings = Settings()

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
