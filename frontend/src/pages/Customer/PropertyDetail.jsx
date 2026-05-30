import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProperty } from '../../services/propertyService.js';
import { getRecommendations } from '../../services/aiService.js';
import { formatPrice, PROPERTY_TYPES } from '../../services/api.js';
import Card from '../../components/Card.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function PropertyDetail() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [property, setProperty] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProperty(id)
      .then((res) => setProperty(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated || !id) return;
    getRecommendations(parseInt(id, 10), 5)
      .then((res) => {
        const recs = res.data?.recommendations || res.data?.data?.recommendations || [];
        setRecommendations(recs);
      })
      .catch(() => setRecommendations([]));
  }, [id, isAuthenticated]);

  if (loading) return <p>Đang tải...</p>;
  if (!property) return <p>Không tìm thấy BĐS.</p>;

  const images = property.images?.length ? property.images : ['https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800'];

  return (
    <div>
      <Link to="/search" style={{ display: 'inline-block', marginBottom: '1rem' }}>← Quay lại tìm kiếm</Link>
      <div className="property-detail">
        <div>
          <img
            src={images[0].startsWith('http') ? images[0] : `http://localhost:3000${images[0]}`}
            alt={property.title}
            style={{ width: '100%', borderRadius: '12px', maxHeight: 400, objectFit: 'cover' }}
          />
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            {images.slice(1, 4).map((img, i) => (
              <img
                key={i}
                src={img.startsWith('http') ? img : `http://localhost:3000${img}`}
                alt=""
                style={{ width: 100, height: 70, objectFit: 'cover', borderRadius: 8 }}
              />
            ))}
          </div>
        </div>
        <div>
          <h1 className="page-title">{property.title}</h1>
          <p className="card-price" style={{ fontSize: '1.5rem' }}>{formatPrice(property.price)}</p>
          <p><strong>Loại:</strong> {PROPERTY_TYPES[property.property_type]}</p>
          <p><strong>Diện tích:</strong> {property.area} m²</p>
          {property.bedrooms > 0 && (
            <p><strong>Phòng ngủ / WC:</strong> {property.bedrooms} / {property.bathrooms}</p>
          )}
          <p><strong>Địa chỉ:</strong> {property.location}, {property.district}, {property.city}</p>
          <p style={{ marginTop: '1rem' }}>{property.description}</p>
          <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#eef5f1', borderRadius: 8 }}>
            <h3>Liên hệ người bán</h3>
            <p><strong>{property.seller_name}</strong></p>
            <p>Email: {property.seller_email}</p>
            <p>Điện thoại: {property.seller_phone || '—'}</p>
          </div>
        </div>
      </div>

      {isAuthenticated && recommendations.length > 0 && (
        <section style={{ marginTop: '3rem' }}>
          <h2 className="page-title" style={{ fontSize: '1.25rem' }}>Gợi ý từ AI</h2>
          <div className="grid-2">
            {recommendations.map((rec) => (
              <div key={rec.id} style={{ background: 'var(--card)', padding: '1rem', borderRadius: 8 }}>
                <Link to={`/property/${rec.id}`}><strong>{rec.title}</strong></Link>
                <p>{formatPrice(rec.price)}</p>
                <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                  Độ tương đồng: {(rec.similarity_score * 100).toFixed(0)}%
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
