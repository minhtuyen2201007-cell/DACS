import Property from '../models/Property.js';
import { sendSuccess, sendError } from '../utils/response.js';
import axios from 'axios';

export async function listProperties(req, res) {
  try {
    const filters = {
      status: req.query.status || 'available',
      property_type: req.query.property_type,
      min_price: req.query.min_price,
      max_price: req.query.max_price,
      min_area: req.query.min_area,
      max_area: req.query.max_area,
      location: req.query.location,
      district: req.query.district,
      city: req.query.city,
      sort: req.query.sort || 'newest',
      limit: req.query.limit || 50,
      offset: req.query.offset || 0,
      seller_id: req.query.seller_id,
    };
    const properties = await Property.findAll(filters);
    return sendSuccess(res, properties);
  } catch (err) {
    console.error('listProperties:', err);
    return sendError(res, 'Lỗi lấy danh sách BĐS', 500, err.message);
  }
}

export async function getProperty(req, res) {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return sendError(res, 'Không tìm thấy BĐS', 404);
    return sendSuccess(res, property);
  } catch (err) {
    return sendError(res, 'Lỗi lấy chi tiết BĐS', 500, err.message);
  }
}

export async function createProperty(req, res) {
  try {
    const seller_id = req.user.id;
    const {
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
    } = req.body;

    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map((f) => `/uploads/${f.filename}`);
    } else if (req.body.images) {
      images = typeof req.body.images === 'string' ? JSON.parse(req.body.images) : req.body.images;
    }

    const id = await Property.create({
      seller_id,
      title,
      description,
      property_type,
      price: parseFloat(price),
      area: parseFloat(area),
      bedrooms: parseInt(bedrooms, 10) || 0,
      bathrooms: parseInt(bathrooms, 10) || 0,
      location,
      district,
      city,
      images,
    });

    const property = await Property.findById(id);
    return sendSuccess(res, property, 'Đăng tin thành công', 201);
  } catch (err) {
    console.error('createProperty:', err);
    return sendError(res, 'Lỗi đăng tin', 500, err.message);
  }
}

export async function updateProperty(req, res) {
  try {
    const updated = await Property.update(req.params.id, req.user.id, req.body);
    if (!updated) return sendError(res, 'Không tìm thấy hoặc không có quyền', 404);
    const property = await Property.findById(req.params.id);
    return sendSuccess(res, property, 'Cập nhật thành công');
  } catch (err) {
    return sendError(res, 'Lỗi cập nhật', 500, err.message);
  }
}

export async function deleteProperty(req, res) {
  try {
    const deleted = await Property.delete(req.params.id, req.user.id);
    if (!deleted) return sendError(res, 'Không tìm thấy hoặc không có quyền', 404);
    return sendSuccess(res, null, 'Xóa tin thành công');
  } catch (err) {
    return sendError(res, 'Lỗi xóa tin', 500, err.message);
  }
}

export async function myListings(req, res) {
  try {
    const properties = await Property.findAll({
      seller_id: req.user.id,
      status: req.query.status,
      sort: req.query.sort || 'newest',
    });
    return sendSuccess(res, properties);
  } catch (err) {
    return sendError(res, 'Lỗi lấy tin của bạn', 500, err.message);
  }
}

// Proxy gọi AI service dự đoán giá
export async function predictPrice(req, res) {
  try {
    const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    const response = await axios.post(`${aiUrl}/predict`, req.body, { timeout: 10000 });
    return sendSuccess(res, response.data);
  } catch (err) {
    const msg = err.response?.data?.detail || err.message;
    return sendError(res, 'Lỗi dự đoán giá AI', 502, msg);
  }
}

// Proxy gọi AI gợi ý BĐS
export async function recommendProperties(req, res) {
  try {
    const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    const properties = await Property.findAll({ status: 'available', limit: 100 });
    const response = await axios.post(
      `${aiUrl}/recommend`,
      {
        ...req.body,
        catalog: properties.map((p) => ({
          id: p.id,
          title: p.title,
          price: parseFloat(p.price),
          area: parseFloat(p.area),
          bedrooms: p.bedrooms,
          property_type: p.property_type,
          district: p.district,
        })),
      },
      { timeout: 10000 }
    );
    return sendSuccess(res, response.data);
  } catch (err) {
    const msg = err.response?.data?.detail || err.message;
    return sendError(res, 'Lỗi gợi ý AI', 502, msg);
  }
}
