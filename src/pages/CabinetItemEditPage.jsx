import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { createItemForm } from '../models';
import CabinetMenu from '../components/CabinetMenu';
import FormField from '../components/FormField';

export default function CabinetItemEditPage({ user, onLogout }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(createItemForm());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/items/${id}`)
      .then(item => {
        if (item.user_id !== user.id && user.role !== 'Admin') {
          setError('Нет прав на редактирование чужой записи');
        } else {
          setForm(createItemForm(item));
        }
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 3 || Number(form.price) <= 0 || form.description.trim().length < 5) {
      return setError('Заполните все поля корректно');
    }

    try {
      await apiRequest(`/cabinet/items/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ ...form, price: Number(form.price) })
      });
      navigate('/cabinet/items');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p>Загрузка...</p>;

  return (
    <div>
      <CabinetMenu onLogout={onLogout} />
      <div className="form-box">
        <h1 style={{ marginBottom: '16px' }}>Редактировать товар #{id}</h1>
        {error && <p className="error-text">{error}</p>}

        {!error && (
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
            <button type="submit" className="btn" style={{ width: '100%' }}>Обновить</button>
          </form>
        )}
      </div>
    </div>
  );
}
