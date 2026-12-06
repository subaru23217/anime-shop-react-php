import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { createItemForm } from '../models';
import CabinetMenu from '../components/CabinetMenu';
import FormField from '../components/FormField';

export default function CabinetItemCreatePage({ onLogout }) {
  const [form, setForm] = useState(createItemForm());
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 3) {
      return setError('Название должно содержать минимум 3 символа');
    }
    if (Number(form.price) <= 0) {
      return setError('Укажите корректную цену больше 0');
    }
    if (form.description.trim().length < 5) {
      return setError('Описание должно быть не короче 5 символов');
    }

    try {
      await apiRequest('/cabinet/items', {
        method: 'POST',
        body: JSON.stringify({ ...form, price: Number(form.price) })
      });
      navigate('/cabinet/items');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <CabinetMenu onLogout={onLogout} />
      <div className="form-box">
        <h1 style={{ marginBottom: '16px' }}>Добавить товар</h1>
        {error && <p className="error-text">{error}</p>}

        <form onSubmit={handleSubmit}>
          <FormField label="Название товара" name="title" value={form.title} onChange={handleChange} required />
          <div className="form-group">
            <label>Категория</label>
            <select name="category" value={form.category} onChange={handleChange}>
              <option value="Кофты">Кофты</option>
              <option value="Манга">Манга</option>
              <option value="Мерч">Мерч</option>
            </select>
          </div>
          <FormField label="Цена (₽)" type="number" name="price" value={form.price} onChange={handleChange} required />
          <FormField label="Описание" name="description" value={form.description} onChange={handleChange} textarea required />
          <button type="submit" className="btn" style={{ width: '100%' }}>Сохранить запись</button>
        </form>
      </div>
    </div>
  );
}
