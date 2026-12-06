import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';

export default function AdminPage() {
  const [contacts, setContacts] = useState([]);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      apiRequest('/admin/contacts'),
      apiRequest('/items')
    ])
      .then(([contactsData, itemsData]) => {
        setContacts(contactsData);
        setItems(itemsData);
      })
      .catch(err => setError(err.message));
  }, []);

  return (
    <div>
      <h1 style={{ marginBottom: '16px' }}>🛡️ Панель администратора</h1>
      {error && <p className="error-text">{error}</p>}

      <h2 style={{ margin: '20px 0 12px' }}>Сообщения из формы «Контакты» ({contacts.length})</h2>
      {contacts.length === 0 ? (
        <p style={{ color: '#a0a0b0' }}>Новых обращений пока нет.</p>
      ) : (
        <div className="grid">
          {contacts.map(msg => (
            <div key={msg.id} className="card">
              <strong>{msg.name} ({msg.email})</strong>
              <p style={{ color: '#c4c4d0', fontSize: '14px' }}>{msg.message}</p>
              <small style={{ color: '#888898' }}>{msg.created_at}</small>
            </div>
          ))}
        </div>
      )}

      <h2 style={{ margin: '28px 0 12px' }}>Все товары на сайте ({items.length})</h2>
      <div className="grid">
        {items.map(item => (
          <div key={item.id} className="card">
            <span className="badge">{item.category} • Автор: {item.author_name}</span>
            <h3>{item.title}</h3>
            <strong>{item.price} ₽</strong>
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
