import { Link } from 'react-router-dom';

export default function ItemCard({ item }) {
  return (
    <div className="card">
      <span className="badge">{item.category || 'Товар'}</span>
      <h3>{item.title}</h3>
      <p style={{ color: '#9898a8', fontSize: '14px' }}>{item.description}</p>
      <div className="card-footer">
        <strong>{item.price} ₽</strong>
        <Link to={`/items/${item.id}`} className="btn btn-secondary">Подробнее</Link>
      </div>
    </div>
  );
}
