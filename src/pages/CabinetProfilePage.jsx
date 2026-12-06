import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import CabinetMenu from '../components/CabinetMenu';
import FormField from '../components/FormField';

export default function CabinetProfilePage({ onLogout, onUpdateUser }) {
  const [profile, setProfile] = useState({ name: '', email: '', role: '', created_at: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    apiRequest('/cabinet/profile')
      .then(data => setProfile(data))
      .catch(err => setError(err.message));
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (profile.name.trim().length < 2 || !profile.email.includes('@')) {
      return setError('Введите корректное имя и email');
    }

    try {
      const res = await apiRequest('/cabinet/profile', {
        method: 'PUT',
        body: JSON.stringify({ name: profile.name, email: profile.email })
      });
      setSuccess(res.message);
      if (res.user) onUpdateUser(res.user);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <CabinetMenu onLogout={onLogout} />
      <div className="form-box">
        <h1 style={{ marginBottom: '12px' }}>Мой профиль</h1>
        <p style={{ fontSize: '13px', color: '#888898', marginBottom: '16px' }}>
          Роль: <strong>{profile.role}</strong> | Дата регистрации: {profile.created_at}
        </p>

        {error && <p className="error-text">{error}</p>}
        {success && <p className="success-text">{success}</p>}

        <form onSubmit={handleSubmit}>
          <FormField label="Имя" name="name" value={profile.name} onChange={handleChange} required />
          <FormField label="Email" type="email" name="email" value={profile.email} onChange={handleChange} required />
          <button type="submit" className="btn" style={{ width: '100%' }}>Сохранить изменения</button>
        </form>
      </div>
    </div>
  );
}
