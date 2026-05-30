import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button.jsx';
import { createProperty } from '../../services/propertyService.js';
import { predictPrice } from '../../services/aiService.js';
import { formatPrice, PROPERTY_TYPES } from '../../services/api.js';

export default function PostProperty() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    property_type: 'house',
    price: '',
    area: '',
    bedrooms: 0,
    bathrooms: 0,
    location: '',
    district: '',
    city: 'TP.HCM',
  });
  const [images, setImages] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handlePredict = async () => {
    try {
      const res = await predictPrice({
        area: parseFloat(form.area),
        location: form.district || form.city,
        bedrooms: parseInt(form.bedrooms, 10) || 0,
        property_type: form.property_type,
      });
      const data = res.data || res;
      setPrediction(data.predicted_price != null ? data : data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Không dự đoán được giá');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    images.forEach((file) => fd.append('images', file));
    try {
      await createProperty(fd);
      navigate('/seller/listings');
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="page-title">Đăng tin bất động sản</h1>
      {error && <div className="alert alert-error">{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem' }}>
        <form onSubmit={handleSubmit} style={{ background: 'var(--card)', padding: '1.5rem', borderRadius: 12 }}>
          <div className="form-group">
            <label>Tiêu đề</label>
            <input name="title" value={form.title} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Loại BĐS</label>
            <select name="property_type" value={form.property_type} onChange={handleChange}>
              {Object.entries(PROPERTY_TYPES).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Giá (VND)</label>
            <input name="price" type="number" value={form.price} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Diện tích (m²)</label>
            <input name="area" type="number" value={form.area} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Phòng ngủ / WC</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input name="bedrooms" type="number" value={form.bedrooms} onChange={handleChange} />
              <input name="bathrooms" type="number" value={form.bathrooms} onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <label>Địa chỉ</label>
            <input name="location" value={form.location} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Quận / Huyện</label>
            <input name="district" value={form.district} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Thành phố</label>
            <input name="city" value={form.city} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Mô tả</label>
            <textarea name="description" value={form.description} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Ảnh (tối đa 10)</label>
            <input type="file" accept="image/*" multiple onChange={(e) => setImages([...e.target.files])} />
          </div>
          <Button type="submit" disabled={loading}>{loading ? 'Đang đăng...' : 'Đăng tin'}</Button>
        </form>

        <aside style={{ background: '#eef5f1', padding: '1.25rem', borderRadius: 12, height: 'fit-content' }}>
          <h3>Dự đoán giá AI</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBottom: '1rem' }}>
            Nhập diện tích và quận, bấm dự đoán trước khi đăng.
          </p>
          <Button type="button" variant="secondary" onClick={handlePredict}>
            Dự đoán giá
          </Button>
          {prediction && (
            <div style={{ marginTop: '1rem' }}>
              <p><strong>Giá gợi ý:</strong></p>
              <p className="card-price">{formatPrice(prediction.predicted_price)}</p>
              <p style={{ fontSize: '0.85rem' }}>
                Độ tin cậy: {((prediction.confidence || 0) * 100).toFixed(0)}%
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
