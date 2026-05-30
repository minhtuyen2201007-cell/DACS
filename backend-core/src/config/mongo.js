/**
 * MongoDB tùy chọn — lưu log hoạt động & cache gợi ý AI.
 * Bật bằng MONGODB_URI trong .env; nếu không có thì bỏ qua.
 */
import { MongoClient } from 'mongodb';

let client = null;
let db = null;

export async function getMongoDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  if (db) return db;
  try {
    client = new MongoClient(uri);
    await client.connect();
    db = client.db(process.env.MONGODB_DB || 'real_estate_logs');
    return db;
  } catch (err) {
    console.warn('MongoDB không kết nối được:', err.message);
    return null;
  }
}

export async function logActivity(userId, action, metadata = {}) {
  const database = await getMongoDb();
  if (!database) return;
  await database.collection('activity_logs').insertOne({
    userId,
    action,
    metadata,
    createdAt: new Date(),
  });
}

export async function saveRecommendationCache(userId, propertyId, recommendations) {
  const database = await getMongoDb();
  if (!database) return;
  await database.collection('recommendation_cache').updateOne(
    { userId, propertyId },
    { $set: { recommendations, updatedAt: new Date() } },
    { upsert: true }
  );
}
