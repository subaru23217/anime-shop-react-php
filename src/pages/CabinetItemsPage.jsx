import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import CabinetMenu from '../components/CabinetMenu';

export default function CabinetItemsPage({ onLogout }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/cabinet/items')
      .then(data => setItems(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <CabinetMenu onLogout={onLogout} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h1>Мои записи (товары)</h1>
        <Link to="/cabinet/items/create" className="btn">+ Добавить</Link>
      </div>

      {loading && <p>Загрузка...</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && items.length === 0 && <p style={{ color: '#a0a0b0' }}>У вас пока нет добавленных товаров.</p>}

      <div className="grid">
        {items.map(item => (
          <div key={item.id} className="card">
            <span className="badge">{item.category}</span>
            <h3>{item.title}</h3>
            <p style={{ color: '#9898a8', fontSize: '14px' }}>{item.description}</p>
            <strong style={{ color: '#ff3b6b' }}>{item.price} ₽</strong>
            <div className="card-footer">
              <Link to={`/cabinet/items/edit/${item.id}`} className="btn btn-secondary">Изменить</Link>
              <Link to={`/cabinet/items/delete/${item.id}`} className="btn btn-danger">Удалить</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
