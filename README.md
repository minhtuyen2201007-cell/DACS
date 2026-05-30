# Nền tảng Bất động sản (Real Estate Platform)

Hệ thống full-stack: **React + Vite** (frontend), **Node.js + Express** (backend), **FastAPI** (AI), **MySQL** (dữ liệu chính), **MongoDB** (tùy chọn — log/gợi ý).

## Cấu trúc thư mục

```
real-estate-platform/
├── frontend/          # React + Vite (port 5173)
├── backend-core/      # Express API (port 3000)
└── ai-service/        # FastAPI ML (port 8000)
```

## Yêu cầu

- Node.js 18+
- Python 3.10+
- MySQL 8+
- (Tùy chọn) MongoDB

## Cài đặt nhanh

### 1. Database MySQL

```bash
cd backend-core
cp .env.example .env
# Chỉnh DB_USER, DB_PASSWORD trong .env
npm install
npm run migrate
npm run seed
```

### 2. Backend

```bash
cd backend-core
npm run dev
```

API: `http://localhost:3000/api/v1`

### 3. AI Service

```bash
cd ai-service
python -m venv venv
# Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Lần chạy đầu sẽ tự train và lưu `price_regressor.pkl`, `recommender.pkl` vào `app/models_ml/`.

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

Mở: `http://localhost:5173`

## Tài khoản demo (sau seed)

| Vai trò    | Email                    | Mật khẩu      |
|-----------|--------------------------|---------------|
| Admin     | admin@realestate.vn      | Password123!  |
| Seller    | seller1@realestate.vn    | Password123!  |
| Customer  | customer1@realestate.vn  | Password123!  |

## API chính

| Method | Endpoint | Mô tả |
|--------|----------|--------|
| POST | `/api/v1/auth/register` | Đăng ký |
| POST | `/api/v1/auth/login` | JWT access + refresh |
| POST | `/api/v1/auth/refresh` | Làm mới access token |
| GET | `/api/v1/properties` | Tìm kiếm, lọc, sắp xếp |
| POST | `/api/v1/ai/predict` | Dự đoán giá (proxy AI) |
| POST | `/api/v1/ai/recommend` | Gợi ý BĐS |
| GET | `/api/v1/admin/dashboard` | Thống kê admin |

Response chuẩn: `{ success, data, message, error }`

## AI endpoints (trực tiếp FastAPI)

- `POST http://localhost:8000/predict`
- `POST http://localhost:8000/recommend` (cần `catalog` từ backend)

## MongoDB (tùy chọn)

Thêm vào `backend-core/.env`:

```
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=real_estate_logs
```

Cài driver: `npm install mongodb` (đã có module `src/config/mongo.js`).

## Vai trò & tính năng

- **Customer**: tìm kiếm, sắp xếp, chi tiết BĐS, gợi ý AI
- **Seller**: đăng/sửa/xóa tin, dự đoán giá AI trước khi đăng
- **Admin**: dashboard Chart.js, quản lý user, hợp đồng/giao dịch

---

## Docker (Windows 11 + Docker Desktop)

Chạy toàn bộ stack bằng **một lệnh**:

```powershell
cd real-estate-platform
docker compose up --build
```

### Lệnh thường dùng

```powershell
docker compose up              # Lần sau (đã build)
docker compose up -d           # Chạy nền
docker compose logs -f backend # Xem log
docker compose down            # Tắt (giữ volume DB)
docker compose down -v         # Reset DB hoàn toàn
```

### URL sau khi up

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend health | http://localhost:3000/api/v1/health |
| FastAPI docs | http://localhost:8000/docs |
| AI health | http://localhost:8000/health |

### Thứ tự khởi động

`mysql` (healthy) → `backend` (healthy) → `ai-service` (healthy) → `frontend`

### Hot reload (dev)

- `./backend-core/src` bind mount + nodemon
- `./frontend/src` bind mount + Vite `usePolling: true`
- `./ai-service/app` bind mount + uvicorn `--reload`
- `.pkl` lưu trong `ai-service/app/models_ml/` (không bake vào image)

### Ghi chú Windows

- `.gitattributes` ép LF cho shell scripts (tránh CRLF lỗi entrypoint)
- Volume dùng relative path `./frontend/src` (không dùng `\`)
- MySQL seed: `init.sql` tạo schema; `backend` entrypoint chạy `seed.js` (bcrypt)
