import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import ItemCard from '../components/ItemCard';

export default function HomePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/items?limit=5')
      .then(data => setItems(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section style={{ background: '#15151e', padding: '36px 24px', borderRadius: '16px', border: '1px solid #242432', marginBottom: '28px' }}>
        <h1 style={{ fontSize: '30px', marginBottom: '10px' }}>⛩️ Добро пожаловать в ANIME DROP</h1>
        <p style={{ color: '#a0a0b0', marginBottom: '18px' }}>
          Эксклюзивные аниме-кофты под заказ, коллекционная манга и редкий мерч от проверенных продавцов.
        </p>
        <Link to="/items" className="btn">Смотреть весь каталог</Link>
      </section>

      <h2>Новые поступления</h2>
      {loading && <p style={{ marginTop: '12px', color: '#a0a0b0' }}>Загрузка товаров...</p>}
      {error && <p className="error-text" style={{ marginTop: '12px' }}>Не удалось загрузить товары: {error}</p>}

      {!loading && !error && items.length === 0 && (
        <p style={{ marginTop: '12px', color: '#a0a0b0' }}>Пока в базе нет товаров. Зарегистрируйтесь и добавьте первый в личном кабинете!</p>
      )}

      <div className="grid">
        {items.map(item => (
          <ItemCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
