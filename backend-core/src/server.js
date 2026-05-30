import app from './app.js';
import dotenv from 'dotenv';
import { connectWithRetry } from './config/database.js';

dotenv.config();

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await connectWithRetry();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Backend chạy tại http://0.0.0.0:${PORT}`);
      console.log(`API base: http://localhost:${PORT}/api/v1`);
    });
  } catch (err) {
    console.error('Không thể khởi động server:', err.message);
    process.exit(1);
  }
}

start();
