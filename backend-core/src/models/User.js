import pool from '../config/database.js';

const User = {
  async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  },

  async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, phone, avatar_url, is_active, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  async create({ name, email, passwordHash, role, phone }) {
    const [result] = await pool.query(
      `INSERT INTO users (name, email, password, role, phone, is_active)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [name, email, passwordHash, role, phone || null]
    );
    return result.insertId;
  },

  async findAll({ role, isActive } = {}) {
    let sql = 'SELECT id, name, email, role, phone, avatar_url, is_active, created_at FROM users WHERE 1=1';
    const params = [];
    if (role) {
      sql += ' AND role = ?';
      params.push(role);
    }
    if (isActive !== undefined) {
      sql += ' AND is_active = ?';
      params.push(isActive ? 1 : 0);
    }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async updateActive(id, isActive) {
    await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [isActive ? 1 : 0, id]);
  },

  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) as total FROM users');
    return rows[0].total;
  },

  async saveRefreshToken(userId, token) {
    await pool.query(
      `INSERT INTO refresh_tokens (user_id, token, expires_at)
       VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))
       ON DUPLICATE KEY UPDATE token = VALUES(token), expires_at = VALUES(expires_at)`,
      [userId, token]
    );
  },

  async findRefreshToken(token) {
    const [rows] = await pool.query(
      `SELECT rt.*, u.id, u.email, u.role, u.name
       FROM refresh_tokens rt
       JOIN users u ON u.id = rt.user_id
       WHERE rt.token = ? AND rt.expires_at > NOW() AND u.is_active = 1`,
      [token]
    );
    return rows[0] || null;
  },

  async deleteRefreshToken(token) {
    await pool.query('DELETE FROM refresh_tokens WHERE token = ?', [token]);
  },
};

export default User;
