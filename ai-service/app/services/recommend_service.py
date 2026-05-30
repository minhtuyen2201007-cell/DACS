"""
Gợi ý BĐS bằng cosine similarity trên feature vector.
Nếu chưa có recommender.pkl thì tạo ma trận tổng hợp.
"""
import joblib
import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler

from app.config import RECOMMENDER_MODEL_PATH

_bundle = None


def _build_features(catalog: list):
    """Vector hóa catalog: price, area, bedrooms, type one-hot"""
    if not catalog:
        return None, []
    df = pd.DataFrame(catalog)
    type_map = {"house": 0, "land": 1, "office": 2}
    df["type_code"] = df["property_type"].map(type_map).fillna(0)
    features = df[["price", "area", "bedrooms", "type_code"]].fillna(0).values.astype(float)
    scaler = MinMaxScaler()
    features_scaled = scaler.fit_transform(features)
    ids = df["id"].tolist()
    titles = df["title"].tolist()
    prices = df["price"].tolist()
    return {
        "features": features_scaled,
        "ids": ids,
        "titles": titles,
        "prices": prices,
        "scaler": scaler,
    }, catalog


def _train_dummy_recommender():
    """Tạo bundle mẫu rỗng — sẽ build runtime từ catalog"""
    bundle = {"version": 1, "placeholder": True}
    joblib.dump(bundle, RECOMMENDER_MODEL_PATH)
    return bundle


def _load_bundle():
    global _bundle
    if _bundle is not None:
        return _bundle
    if not RECOMMENDER_MODEL_PATH.exists():
        _train_dummy_recommender()
    _bundle = joblib.load(RECOMMENDER_MODEL_PATH) if RECOMMENDER_MODEL_PATH.exists() else {}
    return _bundle


def recommend(property_id: int, top_k: int, catalog: list):
    if not catalog or len(catalog) < 2:
        return {"recommendations": []}

    built, _ = _build_features(catalog)
    if built is None:
        return {"recommendations": []}

    features = built["features"]
    ids = built["ids"]
    titles = built["titles"]
    prices = built["prices"]

    try:
        idx = ids.index(property_id)
    except ValueError:
        # Nếu id không có trong catalog, dùng item đầu làm anchor
        idx = 0

    sim = cosine_similarity(features[idx : idx + 1], features)[0]
    order = np.argsort(sim)[::-1]

    recommendations = []
    for i in order:
        if ids[i] == property_id:
            continue
        recommendations.append({
            "id": int(ids[i]),
            "title": titles[i],
            "price": float(prices[i]),
            "similarity_score": round(float(sim[i]), 4),
        })
        if len(recommendations) >= top_k:
            break

    # Lưu ma trận similarity gần đây (optional cache trong pkl)
    cache = {
        "version": 2,
        "last_property_id": property_id,
        "similarity_shape": features.shape,
    }
    joblib.dump({**_load_bundle(), **cache, "features_sample": features[:3].tolist()}, RECOMMENDER_MODEL_PATH)

    return {"recommendations": recommendations}
