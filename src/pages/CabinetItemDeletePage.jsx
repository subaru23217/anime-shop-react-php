import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiRequest } from '../api';
import CabinetMenu from '../components/CabinetMenu';

export default function CabinetItemDeletePage({ user, onLogout }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/items/${id}`)
      .then(data => {
        if (data.user_id !== user.id && user.role !== 'Admin') {
          setError('Вы не можете удалить чужую запись');
        } else {
          setItem(data);
        }
      })
      .catch(err => setError(err.message));
  }, [id, user]);

  const handleDelete = async () => {
    try {
      await apiRequest(`/cabinet/items/${id}`, { method: 'DELETE' });
      navigate('/cabinet/items');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <CabinetMenu onLogout={onLogout} />
      <div className="form-box" style={{ textAlign: 'center' }}>
        <h1 style={{ marginBottom: '14px' }}>Удаление записи</h1>
        {error && <p className="error-text">{error}</p>}

        {item && (
          <>
            <p style={{ marginBottom: '18px', color: '#c4c4d0' }}>
              Вы действительно хотите удалить товар <strong>«{item.title}»</strong>?
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button onClick={handleDelete} className="btn btn-danger">Да, удалить</button>
              <Link to="/cabinet/items" className="btn btn-secondary">Отмена</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
