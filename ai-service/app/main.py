"""
FastAPI AI Service — dự đoán giá & gợi ý BĐS
Endpoints: POST /predict, POST /recommend
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional

from app.config import FRONTEND_ORIGINS
from app.services.predict_service import predict_price
from app.services.recommend_service import recommend

app = FastAPI(title="Real Estate AI Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS + ["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictRequest(BaseModel):
    area: float = Field(..., description="Diện tích m²")
    location: str = Field(..., description="Tên quận/huyện")
    bedrooms: int = 0
    property_type: str = Field(..., pattern="^(house|land|office)$")


class PredictResponse(BaseModel):
    predicted_price: float
    confidence: float


class CatalogItem(BaseModel):
    id: int
    title: str
    price: float
    area: float = 0
    bedrooms: int = 0
    property_type: str = "house"
    district: Optional[str] = None


class RecommendRequest(BaseModel):
    property_id: int
    top_k: int = 5
    catalog: Optional[List[CatalogItem]] = None


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/predict", response_model=PredictResponse)
def predict(body: PredictRequest):
    try:
        result = predict_price(
            area=body.area,
            location=body.location,
            bedrooms=body.bedrooms,
            property_type=body.property_type,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) from e


@app.post("/recommend")
def recommend_endpoint(body: RecommendRequest):
    try:
        catalog = [c.model_dump() for c in (body.catalog or [])]
        if not catalog:
            raise HTTPException(status_code=400, detail="catalog trống — backend phải gửi danh sách BĐS")
        return recommend(body.property_id, body.top_k, catalog)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) from e


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
