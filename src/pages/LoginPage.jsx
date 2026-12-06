import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { createLoginForm } from '../models';
import FormField from '../components/FormField';

export default function LoginPage({ onLogin }) {
  const [form, setForm] = useState(createLoginForm());
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email.includes('@') || form.password.length < 6) {
      return setError('Введите корректный email и пароль (минимум 6 символов)');
    }

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      onLogin(data.user);
      navigate('/cabinet');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="form-box">
      <h1 style={{ marginBottom: '16px' }}>Вход в аккаунт</h1>
      {error && <p className="error-text">{error}</p>}

      <form onSubmit={handleSubmit}>
        <FormField label="Email" type="email" name="email" value={form.email} onChange={handleChange} required />
        <FormField label="Пароль" type="password" name="password" value={form.password} onChange={handleChange} required />
        <button type="submit" className="btn" style={{ width: '100%' }}>Войти</button>
      </form>

      <p style={{ marginTop: '14px', fontSize: '14px', color: '#a0a0b0' }}>
        Нет аккаунта? <Link to="/register" style={{ color: '#ff3b6b' }}>Зарегистрироваться</Link>
      </p>
    </div>
  );
}
