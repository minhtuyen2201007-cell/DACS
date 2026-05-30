import pool from '../config/database.js';

const Property = {
  async create(data) {
    const {
      seller_id,
      title,
      description,
      property_type,
      price,
      area,
      bedrooms,
      bathrooms,
      location,
      district,
      city,
      images,
    } = data;
    const [result] = await pool.query(
      `INSERT INTO properties
       (seller_id, title, description, property_type, price, area, bedrooms, bathrooms,
        location, district, city, images, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available')`,
      [
        seller_id,
        title,
        description,
        property_type,
        price,
        area,
        bedrooms || 0,
        bathrooms || 0,
        location,
        district,
        city,
        JSON.stringify(images || []),
      ]
    );
    return result.insertId;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT p.*, u.name as seller_name, u.email as seller_email, u.phone as seller_phone
       FROM properties p
       JOIN users u ON u.id = p.seller_id
       WHERE p.id = ?`,
      [id]
    );
    const row = rows[0];
    if (row && typeof row.images === 'string') {
      try {
        row.images = JSON.parse(row.images);
      } catch {
        row.images = [];
      }
    }
    return row || null;
  },

  async findAll(filters = {}) {
    let sql = `SELECT p.*, u.name as seller_name
               FROM properties p
               JOIN users u ON u.id = p.seller_id
               WHERE 1=1`;
    const params = [];

    if (filters.status) {
      sql += ' AND p.status = ?';
      params.push(filters.status);
    }
    if (filters.seller_id) {
      sql += ' AND p.seller_id = ?';
      params.push(filters.seller_id);
    }
    if (filters.property_type) {
      sql += ' AND p.property_type = ?';
      params.push(filters.property_type);
    }
    if (filters.min_price) {
      sql += ' AND p.price >= ?';
      params.push(filters.min_price);
    }
    if (filters.max_price) {
      sql += ' AND p.price <= ?';
      params.push(filters.max_price);
    }
    if (filters.min_area) {
      sql += ' AND p.area >= ?';
      params.push(filters.min_area);
    }
    if (filters.max_area) {
      sql += ' AND p.area <= ?';
      params.push(filters.max_area);
    }
    if (filters.location) {
      sql += ' AND (p.location LIKE ? OR p.district LIKE ? OR p.city LIKE ?)';
      const loc = `%${filters.location}%`;
      params.push(loc, loc, loc);
    }
    if (filters.district) {
      sql += ' AND p.district LIKE ?';
      params.push(`%${filters.district}%`);
    }
    if (filters.city) {
      sql += ' AND p.city LIKE ?';
      params.push(`%${filters.city}%`);
    }

    const sortMap = {
      price_asc: 'p.price ASC',
      price_desc: 'p.price DESC',
      area_asc: 'p.area ASC',
      area_desc: 'p.area DESC',
      newest: 'p.created_at DESC',
    };
    const orderBy = sortMap[filters.sort] || 'p.created_at DESC';
    sql += ` ORDER BY ${orderBy}`;

    if (filters.limit) {
      sql += ' LIMIT ?';
      params.push(parseInt(filters.limit, 10));
    }
    if (filters.offset) {
      sql += ' OFFSET ?';
      params.push(parseInt(filters.offset, 10));
    }

    const [rows] = await pool.query(sql, params);
    return rows.map((row) => {
      if (typeof row.images === 'string') {
        try {
          row.images = JSON.parse(row.images);
        } catch {
          row.images = [];
        }
      }
      return row;
    });
  },

  async update(id, sellerId, data) {
    const fields = [];
    const params = [];
    const allowed = [
      'title',
      'description',
      'property_type',
      'price',
      'area',
      'bedrooms',
      'bathrooms',
      'location',
      'district',
      'city',
      'status',
    ];
    for (const key of allowed) {
      if (data[key] !== undefined) {
        fields.push(`${key} = ?`);
        params.push(data[key]);
      }
    }
    if (data.images !== undefined) {
      fields.push('images = ?');
      params.push(JSON.stringify(data.images));
    }
    if (fields.length === 0) return false;
    params.push(id, sellerId);
    const [result] = await pool.query(
      `UPDATE properties SET ${fields.join(', ')}, updated_at = NOW()
       WHERE id = ? AND seller_id = ?`,
      params
    );
    return result.affectedRows > 0;
  },

  async delete(id, sellerId) {
    const [result] = await pool.query('DELETE FROM properties WHERE id = ? AND seller_id = ?', [
      id,
      sellerId,
    ]);
    return result.affectedRows > 0;
  },

  async count(status) {
    let sql = 'SELECT COUNT(*) as total FROM properties';
    const params = [];
    if (status) {
      sql += ' WHERE status = ?';
      params.push(status);
    }
    const [rows] = await pool.query(sql, params);
    return rows[0].total;
  },

  async avgPriceByDistrict() {
    const [rows] = await pool.query(
      `SELECT district, city, AVG(price) as avg_price, COUNT(*) as count
       FROM properties
       GROUP BY district, city
       ORDER BY avg_price DESC`
    );
    return rows;
  },

  async updateStatus(id, status) {
    await pool.query('UPDATE properties SET status = ? WHERE id = ?', [status, id]);
  },

  async trendByMonth() {
    const [rows] = await pool.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m') as month,
              COUNT(*) as listings,
              AVG(price) as avg_price
       FROM properties
       GROUP BY DATE_FORMAT(created_at, '%Y-%m')
       ORDER BY month ASC
       LIMIT 12`
    );
    return rows;
  },
};

export default Property;
