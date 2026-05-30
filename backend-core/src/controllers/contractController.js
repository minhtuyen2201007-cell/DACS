import Transaction from '../models/Transaction.js';
import User from '../models/User.js';
import Property from '../models/Property.js';
import { sendSuccess, sendError } from '../utils/response.js';

export async function listTransactions(req, res) {
  try {
    const transactions = await Transaction.findAll({ status: req.query.status });
    return sendSuccess(res, transactions);
  } catch (err) {
    return sendError(res, 'Lỗi lấy giao dịch', 500, err.message);
  }
}

export async function updateTransactionStatus(req, res) {
  try {
    const { status, notes } = req.body;
    const allowed = ['pending', 'completed', 'cancelled'];
    if (!allowed.includes(status)) {
      return sendError(res, 'Trạng thái không hợp lệ', 400);
    }
    const updated = await Transaction.updateStatus(req.params.id, status, notes);
    if (!updated) return sendError(res, 'Không tìm thấy giao dịch', 404);
    const tx = await Transaction.findById(req.params.id);
    if (status === 'completed' && tx) {
      await Property.updateStatus(tx.property_id, 'sold');
    }
    return sendSuccess(res, tx, 'Cập nhật trạng thái thành công');
  } catch (err) {
    return sendError(res, 'Lỗi cập nhật', 500, err.message);
  }
}

export async function getDashboardStats(req, res) {
  try {
    const [totalProperties, totalUsers, revenue, avgByDistrict, trend, txByStatus] =
      await Promise.all([
        Property.count(),
        User.count(),
        Transaction.totalRevenue(),
        Property.avgPriceByDistrict(),
        Property.trendByMonth(),
        Transaction.countByStatus(),
      ]);

    return sendSuccess(res, {
      totalProperties,
      totalUsers,
      revenue,
      avgPriceByDistrict: avgByDistrict,
      monthlyTrend: trend,
      transactionsByStatus: txByStatus,
    });
  } catch (err) {
    console.error('getDashboardStats:', err);
    return sendError(res, 'Lỗi thống kê', 500, err.message);
  }
}

export async function listUsers(req, res) {
  try {
    const users = await User.findAll({
      role: req.query.role,
      isActive: req.query.is_active !== undefined ? req.query.is_active === 'true' : undefined,
    });
    return sendSuccess(res, users);
  } catch (err) {
    return sendError(res, 'Lỗi lấy danh sách user', 500, err.message);
  }
}

export async function toggleUserActive(req, res) {
  try {
    const { is_active } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return sendError(res, 'Không tìm thấy user', 404);
    if (user.role === 'admin') {
      return sendError(res, 'Không thể khóa tài khoản admin', 403);
    }
    await User.updateActive(req.params.id, is_active);
    const updated = await User.findById(req.params.id);
    return sendSuccess(res, updated, is_active ? 'Mở khóa thành công' : 'Khóa tài khoản thành công');
  } catch (err) {
    return sendError(res, 'Lỗi cập nhật user', 500, err.message);
  }
}
