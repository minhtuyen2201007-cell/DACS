import api from './api.js';

export async function predictPrice(payload) {
  const { data } = await api.post('/ai/predict', payload);
  return data;
}

export async function getRecommendations(propertyId, topK = 5) {
  const { data } = await api.post('/ai/recommend', {
    property_id: propertyId,
    top_k: topK,
  });
  return data;
}
