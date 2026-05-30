import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import propertyRoutes from './routes/propertyRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import * as propertyController from './controllers/propertyController.js';
import { authenticate, authorize } from './middlewares/authMiddleware.js';
import { sendError, sendSuccess } from './utils/response.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/properties', propertyRoutes);
app.use('/api/v1/admin', adminRoutes);

// Alias /api/v1/ai/* cho frontend services
app.post(
  '/api/v1/ai/predict',
  authenticate,
  authorize('seller', 'admin', 'customer'),
  propertyController.predictPrice
);
app.post('/api/v1/ai/recommend', authenticate, propertyController.recommendProperties);

app.get('/api/v1/health', (_req, res) => {
  sendSuccess(res, { status: 'ok' }, 'OK');
});

app.use((_req, res) => {
  sendError(res, 'Không tìm thấy endpoint', 404);
});

app.use((err, _req, res, _next) => {
  console.error(err);
  sendError(res, 'Lỗi server', 500, err.message);
});

export default app;
