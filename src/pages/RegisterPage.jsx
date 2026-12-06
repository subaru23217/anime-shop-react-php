import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { createRegisterForm } from '../models';
import FormField from '../components/FormField';

export default function RegisterPage() {
  const [form, setForm] = useState(createRegisterForm());
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      return setError('Имя должно быть не короче 2 символов');
    }
    if (!form.email.includes('@')) {
      return setError('Введите корректный email');
    }
    if (form.password.length < 6) {
      return setError('Пароль должен содержать минимум 6 символов');
    }
    if (form.password !== form.confirmPassword) {
      return setError('Пароли не совпадают');
    }

    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      navigate('/login');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="form-box">
      <h1 style={{ marginBottom: '16px' }}>Регистрация</h1>
      {error && <p className="error-text">{error}</p>}

      <form onSubmit={handleSubmit}>
        <FormField label="Имя" name="name" value={form.name} onChange={handleChange} required />
        <FormField label="Email" type="email" name="email" value={form.email} onChange={handleChange} required />
        <FormField label="Пароль (мин. 6 символов)" type="password" name="password" value={form.password} onChange={handleChange} required />
        <FormField label="Подтверждение пароля" type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} required />
        <button type="submit" className="btn" style={{ width: '100%' }}>Создать аккаунт</button>
      </form>

      <p style={{ marginTop: '14px', fontSize: '14px', color: '#a0a0b0' }}>
        Уже есть аккаунт? <Link to="/login" style={{ color: '#ff3b6b' }}>Войти</Link>
      </p>
    </div>
  );
}
