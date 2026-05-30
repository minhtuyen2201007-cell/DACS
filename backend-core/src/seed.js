import bcrypt from 'bcryptjs';
import pool from './config/database.js';
import dotenv from 'dotenv';

dotenv.config();

const sampleImages = JSON.stringify([
  'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
]);

async function seed() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  // Admin
  await pool.query(
    `INSERT IGNORE INTO users (id, name, email, password, role, phone, is_active)
     VALUES (1, 'Admin Hệ Thống', 'admin@realestate.vn', ?, 'admin', '0901000001', 1)`,
    [passwordHash]
  );

  // 2 sellers
  const sellers = [
    [2, 'Nguyễn Văn Bán', 'seller1@realestate.vn', '0902000001'],
    [3, 'Trần Thị Môi Giới', 'seller2@realestate.vn', '0902000002'],
  ];
  for (const [id, name, email, phone] of sellers) {
    await pool.query(
      `INSERT IGNORE INTO users (id, name, email, password, role, phone, is_active)
       VALUES (?, ?, ?, ?, 'seller', ?, 1)`,
      [id, name, email, passwordHash, phone]
    );
  }

  // 5 customers
  for (let i = 0; i < 5; i++) {
    const id = 4 + i;
    await pool.query(
      `INSERT IGNORE INTO users (id, name, email, password, role, phone, is_active)
       VALUES (?, ?, ?, ?, 'customer', ?, 1)`,
      [id, `Khách Hàng ${i + 1}`, `customer${i + 1}@realestate.vn`, passwordHash, `090300000${i}`]
    );
  }

  const properties = [
    [1, 2, 'Nhà phố Quận 1 view đẹp', 'house', 8500000000, 120, 4, 3, '123 Nguyễn Huệ', 'Quận 1', 'TP.HCM'],
    [2, 2, 'Căn hộ cao cấp Quận 7', 'house', 5200000000, 85, 3, 2, '456 Nguyễn Văn Linh', 'Quận 7', 'TP.HCM'],
    [3, 3, 'Đất nền Bình Chánh', 'land', 2100000000, 200, 0, 0, 'Khu đô thị X', 'Bình Chánh', 'TP.HCM'],
    [4, 2, 'Mặt bằng kinh doanh Quận 3', 'office', 15000000000, 250, 0, 2, '789 Võ Văn Tần', 'Quận 3', 'TP.HCM'],
    [5, 3, 'Biệt thự Thủ Đức', 'house', 12000000000, 300, 5, 4, 'Khu Villa Park', 'Thủ Đức', 'TP.HCM'],
    [6, 2, 'Nhà trọ Quận 10', 'house', 3200000000, 60, 2, 1, '321 Sư Vạn Hòa', 'Quận 10', 'TP.HCM'],
    [7, 3, 'Đất thổ cư Long An', 'land', 1800000000, 150, 0, 0, 'Xã Tân An', 'Long An', 'Long An'],
    [8, 2, 'Văn phòng Quận 1', 'office', 9800000000, 180, 0, 3, '88 Pasteur', 'Quận 1', 'TP.HCM'],
    [9, 3, 'Nhà liền kề Bình Dương', 'house', 4500000000, 100, 3, 2, 'KDC An Phú', 'Dĩ An', 'Bình Dương'],
    [10, 2, 'Shophouse Quận 2', 'office', 11000000000, 140, 0, 2, 'Thảo Điền', 'Quận 2', 'TP.HCM'],
  ];

  for (const [id, seller_id, title, type, price, area, bed, bath, loc, dist, city] of properties) {
    await pool.query(
      `INSERT IGNORE INTO properties
       (id, seller_id, title, description, property_type, price, area, bedrooms, bathrooms,
        location, district, city, images, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available')`,
      [
        id,
        seller_id,
        title,
        `Mô tả chi tiết cho ${title}. Vị trí đắc địa, tiện ích đầy đủ.`,
        type,
        price,
        area,
        bed,
        bath,
        loc,
        dist,
        city,
        sampleImages,
      ]
    );
  }

  // Sample transactions
  await pool.query(
    `INSERT IGNORE INTO transactions (id, property_id, buyer_id, seller_id, amount, status, notes)
     VALUES
     (1, 1, 4, 2, 8500000000, 'completed', 'Hoàn tất hợp đồng'),
     (2, 4, 5, 2, 15000000000, 'pending', 'Đang chờ ký'),
     (3, 3, 6, 3, 2100000000, 'cancelled', 'Khách hủy')`
  );

  console.log('Seed xong. Tài khoản mật khẩu: Password123!');
  console.log('Admin: admin@realestate.vn');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed lỗi:', err);
  process.exit(1);
});
