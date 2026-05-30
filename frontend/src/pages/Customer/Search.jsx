import { useEffect, useState } from 'react';
import Card from '../../components/Card.jsx';
import Button from '../../components/Button.jsx';
import { searchProperties } from '../../services/propertyService.js';
import { PROPERTY_TYPES } from '../../services/api.js';

const defaultFilters = {
  min_price: '',
  max_price: '',
  min_area: '',
  max_area: '',
  location: '',
  property_type: '',
  sort: 'newest',
};

export default function Search() {
  const [filters, setFilters] = useState(defaultFilters);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== '' && v !== undefined)
      );
      const res = await searchProperties(params);
      setProperties(res.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <div>
      <h1 className="page-title">Tìm kiếm bất động sản</h1>
      <div className="filters-bar">
        <input name="location" placeholder="Vị trí / quận / thành phố" value={filters.location} onChange={handleChange} />
        <select name="property_type" value={filters.property_type} onChange={handleChange}>
          <option value="">Loại BĐS</option>
          {Object.entries(PROPERTY_TYPES).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <input name="min_price" type="number" placeholder="Giá tối thiểu" value={filters.min_price} onChange={handleChange} />
        <input name="max_price" type="number" placeholder="Giá tối đa" value={filters.max_price} onChange={handleChange} />
        <input name="min_area" type="number" placeholder="Diện tích min (m²)" value={filters.min_area} onChange={handleChange} />
        <input name="max_area" type="number" placeholder="Diện tích max (m²)" value={filters.max_area} onChange={handleChange} />
        <select name="sort" value={filters.sort} onChange={handleChange}>
          <option value="newest">Mới nhất</option>
          <option value="price_asc">Giá tăng dần</option>
          <option value="price_desc">Giá giảm dần</option>
          <option value="area_asc">Diện tích tăng</option>
          <option value="area_desc">Diện tích giảm</option>
        </select>
        <Button onClick={load}>Lọc</Button>
      </div>

      {loading ? <p>Đang tải...</p> : (
        <div className="grid-2">
          {properties.length === 0 ? <p>Không tìm thấy BĐS phù hợp.</p> : properties.map((p) => (
            <Card key={p.id} property={p} />
          ))}
        </div>
      )}
    </div>
  );
}
