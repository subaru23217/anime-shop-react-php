import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import ItemCard from '../components/ItemCard';

export default function ItemsPage() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('Все');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/items')
      .then(data => setItems(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredItems = category === 'Все'
    ? items
    : items.filter(item => item.category === category);

  return (
    <div>
      <h1>Каталог товаров</h1>

      <div style={{ display: 'flex', gap: '10px', margin: '16px 0', flexWrap: 'wrap' }}>
        {['Все', 'Кофты', 'Манга', 'Мерч'].map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`btn ${category === cat ? '' : 'btn-secondary'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading && <p style={{ color: '#a0a0b0' }}>Загрузка каталога...</p>}
      {error && <p className="error-text">{error}</p>}

      <div className="grid">
        {filteredItems.map(item => (
          <ItemCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
