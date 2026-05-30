import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import { searchProperties } from '../../services/propertyService.js';

export default function Home() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    searchProperties({ sort: 'newest', limit: 6 })
      .then((res) => setProperties(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section style={{ marginBottom: '2rem', textAlign: 'center', padding: '2rem 0' }}>
        <h1 className="page-title" style={{ fontSize: '2.25rem' }}>
          Tìm ngôi nhà mơ ước của bạn
        </h1>
        <p style={{ color: 'var(--muted)', maxWidth: 560, margin: '0 auto 1.5rem' }}>
          Nền tảng bất động sản với gợi ý AI thông minh — nhà, đất, mặt bằng trên toàn quốc.
        </p>
        <Link to="/search">
          <Button>Tìm kiếm ngay</Button>
        </Link>
      </section>

      <h2 className="page-title" style={{ fontSize: '1.25rem' }}>BĐS mới nhất</h2>
      {loading ? (
        <p>Đang tải...</p>
      ) : (
        <div className="grid-2">
          {properties.map((p) => (
            <Card key={p.id} property={p} />
          ))}
        </div>
      )}
    </div>
  );
}
