import { Link } from 'react-router-dom';
import { formatPrice, PROPERTY_TYPES } from '../services/api.js';
import './Card.css';

export default function Card({ property, showActions, onEdit, onDelete }) {
  const images = property.images || [];
  const img = images[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400';

  return (
    <article className="property-card">
      <Link to={`/property/${property.id}`} className="card-image-link">
        <img src={img.startsWith('http') ? img : `http://localhost:3000${img}`} alt={property.title} />
        <span className="card-type">{PROPERTY_TYPES[property.property_type] || property.property_type}</span>
      </Link>
      <div className="card-body">
        <Link to={`/property/${property.id}`}>
          <h3>{property.title}</h3>
        </Link>
        <p className="card-price">{formatPrice(property.price)}</p>
        <p className="card-meta">
          {property.area} m² · {property.district}, {property.city}
        </p>
        {property.bedrooms > 0 && (
          <p className="card-meta">{property.bedrooms} PN · {property.bathrooms} WC</p>
        )}
        {showActions && (
          <div className="card-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onEdit?.(property)}>
              Sửa
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete?.(property)}>
              Xóa
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
