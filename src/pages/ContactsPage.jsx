import { useState } from 'react';
import { apiRequest } from '../api';
import FormField from '../components/FormField';

export default function ContactsPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.name.trim().length < 2) {
      return setError('Введите корректное имя');
    }
    if (!form.email.includes('@')) {
      return setError('Введите корректный email');
    }
    if (form.message.trim().length < 5) {
      return setError('Сообщение должно содержать минимум 5 символов');
    }

    try {
      const res = await apiRequest('/contact', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setSuccess(res.message || 'Сообщение успешно отправлено!');
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="form-box">
      <h1 style={{ marginBottom: '16px' }}>Контакты и обратная связь</h1>
      <p style={{ color: '#a0a0b0', marginBottom: '18px', fontSize: '14px' }}>
        Есть вопрос по размерам кофт или предзаказу манги? Напишите нам!
      </p>

      {error && <p className="error-text">{error}</p>}
      {success && <p className="success-text">{success}</p>}

      <form onSubmit={handleSubmit}>
        <FormField label="Ваше имя" name="name" value={form.name} onChange={handleChange} required />
        <FormField label="Email для ответа" type="email" name="email" value={form.email} onChange={handleChange} required />
        <FormField label="Сообщение" name="message" value={form.message} onChange={handleChange} textarea required />
        <button type="submit" className="btn" style={{ width: '100%' }}>Отправить сообщение</button>
      </form>
    </div>
  );
}
