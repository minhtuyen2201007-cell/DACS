import pool from '../config/database.js';

const Transaction = {
  async findAll(filters = {}) {
    let sql = `SELECT t.*,
                      p.title as property_title,
                      buyer.name as buyer_name,
                      seller.name as seller_name
               FROM transactions t
               JOIN properties p ON p.id = t.property_id
               JOIN users buyer ON buyer.id = t.buyer_id
               JOIN users seller ON seller.id = t.seller_id
               WHERE 1=1`;
    const params = [];
    if (filters.status) {
      sql += ' AND t.status = ?';
      params.push(filters.status);
    }
    sql += ' ORDER BY t.transaction_date DESC';
    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT t.*, p.title as property_title
       FROM transactions t
       JOIN properties p ON p.id = t.property_id
       WHERE t.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async updateStatus(id, status, notes) {
    const [result] = await pool.query(
      'UPDATE transactions SET status = ?, notes = COALESCE(?, notes) WHERE id = ?',
      [status, notes, id]
    );
    return result.affectedRows > 0;
  },

  async create(data) {
    const { property_id, buyer_id, seller_id, amount, contract_url, notes } = data;
    const [result] = await pool.query(
      `INSERT INTO transactions
       (property_id, buyer_id, seller_id, amount, transaction_date, status, contract_url, notes)
       VALUES (?, ?, ?, ?, NOW(), 'pending', ?, ?)`,
      [property_id, buyer_id, seller_id, amount, contract_url || null, notes || null]
    );
    return result.insertId;
  },

  async totalRevenue() {
    const [rows] = await pool.query(
      `SELECT COALESCE(SUM(amount), 0) as total
       FROM transactions WHERE status = 'completed'`
    );
    return parseFloat(rows[0].total) || 0;
  },

  async countByStatus() {
    const [rows] = await pool.query(
      `SELECT status, COUNT(*) as count FROM transactions GROUP BY status`
    );
    return rows;
  },
};

export default Transaction;
