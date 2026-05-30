import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/response.js';

function generateTokens(user) {
  const payload = { id: user.id, role: user.role, email: user.email, name: user.name };
  const accessSecret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
  const refreshSecret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;
  const accessToken = jwt.sign(payload, accessSecret, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
  });
  const refreshToken = jwt.sign({ id: user.id }, refreshSecret, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d',
  });
  return { accessToken, refreshToken };
}

export async function register(req, res) {
  try {
    const { name, email, password, role, phone } = req.body;
    if (!name || !email || !password) {
      return sendError(res, 'Thiếu thông tin bắt buộc', 400);
    }
    const allowedRoles = ['customer', 'seller'];
    const userRole = allowedRoles.includes(role) ? role : 'customer';

    const existing = await User.findByEmail(email);
    if (existing) {
      return sendError(res, 'Email đã được sử dụng', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = await User.create({
      name,
      email,
      passwordHash,
      role: userRole,
      phone,
    });

    const user = await User.findById(userId);
    const tokens = generateTokens(user);
    await User.saveRefreshToken(userId, tokens.refreshToken);

    return sendSuccess(
      res,
      {
        user,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      },
      'Đăng ký thành công',
      201
    );
  } catch (err) {
    console.error('register:', err);
    return sendError(res, 'Lỗi đăng ký', 500, err.message);
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return sendError(res, 'Email và mật khẩu là bắt buộc', 400);
    }

    const user = await User.findByEmail(email);
    if (!user) {
      return sendError(res, 'Email hoặc mật khẩu không đúng', 401);
    }
    if (!user.is_active) {
      return sendError(res, 'Tài khoản đã bị khóa', 403);
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return sendError(res, 'Email hoặc mật khẩu không đúng', 401);
    }

    const safeUser = await User.findById(user.id);
    const tokens = generateTokens(safeUser);
    await User.saveRefreshToken(user.id, tokens.refreshToken);

    return sendSuccess(res, {
      user: safeUser,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (err) {
    console.error('login:', err);
    return sendError(res, 'Lỗi đăng nhập', 500, err.message);
  }
}

export async function refresh(req, res) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return sendError(res, 'Thiếu refresh token', 400);
    }

    const stored = await User.findRefreshToken(refreshToken);
    if (!stored) {
      return sendError(res, 'Refresh token không hợp lệ', 401);
    }

    jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
    const user = await User.findById(stored.user_id);
    if (!user || !user.is_active) {
      return sendError(res, 'Người dùng không hợp lệ', 401);
    }

    const tokens = generateTokens(user);
    await User.saveRefreshToken(user.id, tokens.refreshToken);

    return sendSuccess(res, {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (err) {
    return sendError(res, 'Refresh token hết hạn', 401, err.message);
  }
}

export async function logout(req, res) {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await User.deleteRefreshToken(refreshToken);
    }
    return sendSuccess(res, null, 'Đăng xuất thành công');
  } catch (err) {
    return sendError(res, 'Lỗi đăng xuất', 500, err.message);
  }
}

export async function getProfile(req, res) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return sendError(res, 'Không tìm thấy người dùng', 404);
    return sendSuccess(res, user);
  } catch (err) {
    return sendError(res, 'Lỗi lấy thông tin', 500, err.message);
  }
}
