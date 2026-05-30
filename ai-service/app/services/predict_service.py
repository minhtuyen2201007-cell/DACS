"""
Dịch vụ dự đoán giá BĐS bằng Random Forest Regressor.
Nếu chưa có file .pkl thì train model mẫu và lưu lại.
"""
import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder

from app.config import PRICE_MODEL_PATH

# Mã hóa quận/huyện mẫu (TP.HCM)
DISTRICTS = [
    "Quận 1", "Quận 2", "Quận 3", "Quận 7", "Quận 10",
    "Thủ Đức", "Bình Chánh", "Bình Dương", "Long An", "Dĩ An",
]
PROPERTY_TYPES = ["house", "land", "office"]

_model = None
_district_encoder = None
_type_encoder = None


def _train_dummy_model():
    """Train model giả với dữ liệu tổng hợp khi chưa có .pkl"""
    global _district_encoder, _type_encoder
    np.random.seed(42)
    n = 200
    rows = []
    for _ in range(n):
        ptype = np.random.choice(PROPERTY_TYPES)
        district = np.random.choice(DISTRICTS)
        area = np.random.uniform(50, 400)
        bedrooms = int(np.random.randint(0, 6)) if ptype == "house" else 0
        base = {"house": 80e6, "land": 25e6, "office": 120e6}[ptype]
        district_mult = 1.0 + DISTRICTS.index(district) * 0.08
        price = base * area * district_mult * (1 + bedrooms * 0.05) * np.random.uniform(0.9, 1.1)
        rows.append({
            "area": area,
            "district": district,
            "bedrooms": bedrooms,
            "property_type": ptype,
            "price": price,
        })
    df = pd.DataFrame(rows)
    _district_encoder = LabelEncoder().fit(DISTRICTS)
    _type_encoder = LabelEncoder().fit(PROPERTY_TYPES)

    X = np.column_stack([
        df["area"].values,
        _district_encoder.transform(df["district"]),
        df["bedrooms"].values,
        _type_encoder.transform(df["property_type"]),
    ])
    y = df["price"].values
    model = RandomForestRegressor(n_estimators=50, random_state=42)
    model.fit(X, y)

    bundle = {
        "model": model,
        "district_encoder": _district_encoder,
        "type_encoder": _type_encoder,
        "districts": list(DISTRICTS),
        "property_types": list(PROPERTY_TYPES),
    }
    joblib.dump(bundle, PRICE_MODEL_PATH)
    return bundle


def _load_model():
    global _model, _district_encoder, _type_encoder
    if _model is not None:
        return _model
    if not PRICE_MODEL_PATH.exists():
        bundle = _train_dummy_model()
    else:
        bundle = joblib.load(PRICE_MODEL_PATH)
    _model = bundle["model"]
    _district_encoder = bundle["district_encoder"]
    _type_encoder = bundle["type_encoder"]
    return bundle


def predict_price(area: float, location: str, bedrooms: int, property_type: str):
    bundle = _load_model()
    model = bundle["model"]
    de = bundle["district_encoder"]
    te = bundle["type_encoder"]

    # Chuẩn hóa location về district gần nhất
    loc = location.strip()
    if loc not in de.classes_:
        matched = next((d for d in de.classes_ if d.lower() in loc.lower() or loc.lower() in d.lower()), de.classes_[0])
        loc = matched

    ptype = property_type if property_type in te.classes_ else "house"
    X = np.array([[
        area,
        de.transform([loc])[0],
        bedrooms,
        te.transform([ptype])[0],
    ]])
    pred = float(model.predict(X)[0])
    # Confidence từ độ lệch cây (proxy đơn giản)
    if hasattr(model, "estimators_"):
        preds = np.array([t.predict(X)[0] for t in model.estimators_[:10]])
        std = np.std(preds) / (pred + 1e-6)
        confidence = float(max(0.5, min(0.99, 1 - std)))
    else:
        confidence = 0.85

    return {"predicted_price": round(pred, 0), "confidence": round(confidence, 4)}
