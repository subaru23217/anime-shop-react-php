import { useState } from 'react';
import { apiRequest } from '../api';
import CabinetMenu from '../components/CabinetMenu';
import FormField from '../components/FormField';

export default function CabinetChangePasswordPage({ onLogout }) {
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.newPassword.length < 6) {
      return setError('Новый пароль должен быть не короче 6 символов');
    }
    if (form.newPassword !== form.confirmPassword) {
      return setError('Новые пароли не совпадают');
    }

    try {
      const res = await apiRequest('/cabinet/change-password', {
        method: 'POST',
        body: JSON.stringify({ oldPassword: form.oldPassword, newPassword: form.newPassword })
      });
      setSuccess(res.message);
      setForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <CabinetMenu onLogout={onLogout} />
      <div className="form-box">
        <h1 style={{ marginBottom: '16px' }}>Смена пароля</h1>
        {error && <p className="error-text">{error}</p>}
        {success && <p className="success-text">{success}</p>}

        <form onSubmit={handleSubmit}>
          <FormField label="Текущий пароль" type="password" name="oldPassword" value={form.oldPassword} onChange={handleChange} required />
          <FormField label="Новый пароль (мин. 6 символов)" type="password" name="newPassword" value={form.newPassword} onChange={handleChange} required />
          <FormField label="Повторите новый пароль" type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} required />
          <button type="submit" className="btn" style={{ width: '100%' }}>Обновить пароль</button>
        </form>
      </div>
    </div>
  );
}
