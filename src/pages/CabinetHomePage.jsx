import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import CabinetMenu from '../components/CabinetMenu';

export default function CabinetHomePage({ user, onLogout }) {
  const [count, setCount] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/cabinet/summary')
      .then(data => setCount(data.count))
      .catch(err => setError(err.message));
  }, []);

  return (
    <div>
      <CabinetMenu onLogout={onLogout} />
      <div className="card">
        <h1>Привет, {user.name}!</h1>
        <p style={{ color: '#a0a0b0' }}>Ваша роль в системе: <strong>{user.role}</strong></p>
        {error ? (
          <p className="error-text">{error}</p>
        ) : (
          <p style={{ fontSize: '20px', marginTop: '10px' }}>
            У вас <strong style={{ color: '#ff3b6b' }}>{count}</strong> записей в каталоге
          </p>
        )}
      </div>
    </div>
  );
}
