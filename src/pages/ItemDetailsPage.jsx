import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiRequest } from '../api';

export default function ItemDetailsPage() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/items/${id}`)
      .then(data => setItem(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p>Загрузка товара...</p>;
  if (error) return (
    <div>
      <p className="error-text">{error}</p>
      <Link to="/items" className="btn btn-secondary">← Назад в каталог</Link>
    </div>
  );

  return (
    <div className="card" style={{ maxWidth: '650px', margin: '0 auto' }}>
      <span className="badge">{item.category}</span>
      <h1>{item.title}</h1>
      <p style={{ color: '#c4c4d0', lineHeight: '1.6' }}>{item.description}</p>
      <p style={{ fontSize: '14px', color: '#888898' }}>
        Продавец: <strong>{item.author_name}</strong> | Добавлено: {item.created_at}
      </p>
      <div className="card-footer">
        <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#ff3b6b' }}>{item.price} ₽</span>
        <Link to="/items" className="btn btn-secondary">← Вернуться в каталог</Link>
      </div>
    </div>
  );
}

