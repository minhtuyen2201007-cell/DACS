import jwt from 'jsonwebtoken';
import { sendError } from '../utils/response.js';

const accessSecret = () => process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;

// Xác thực JWT access token, gắn req.user = { id, role, email, name }
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return sendError(res, 'Token không hợp lệ', 401);
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, accessSecret());
    req.user = {
      id: decoded.id,
      role: decoded.role,
      email: decoded.email,
      name: decoded.name,
    };
    next();
  } catch {
    return sendError(res, 'Token hết hạn hoặc không hợp lệ', 401);
  }
}

// Phân quyền theo role
export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendError(res, 'Không có quyền truy cập', 403);
    }
    next();
  };
}
