#!/bin/sh
set -e

echo "Đang chờ MySQL sẵn sàng..."

until node -e "
import('mysql2/promise').then(async (m) => {
  const c = await m.default.createConnection({
    host: process.env.DB_HOST || 'mysql',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  });
  await c.ping();
  await c.end();
  process.exit(0);
}).catch(() => process.exit(1));
"; do
  echo "MySQL chưa sẵn sàng, thử lại sau 3s..."
  sleep 3
done

echo "MySQL đã kết nối."

if [ "${RUN_SEED}" = "true" ]; then
  echo "Chạy seed dữ liệu mẫu (idempotent)..."
  node src/seed.js || echo "Seed bỏ qua (có thể đã tồn tại)."
fi

exec "$@"
