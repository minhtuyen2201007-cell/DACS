import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models_ml"
MODELS_DIR.mkdir(parents=True, exist_ok=True)

PRICE_MODEL_PATH = MODELS_DIR / "price_regressor.pkl"
RECOMMENDER_MODEL_PATH = MODELS_DIR / "recommender.pkl"

# CORS — cho phép frontend Vite
FRONTEND_ORIGINS = os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(",")
