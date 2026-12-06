import { Link } from 'react-router-dom';

export default function CabinetMenu({ onLogout }) {
  return (
    <div className="cabinet-nav">
      <Link to="/cabinet" className="btn btn-secondary">Сводка</Link>
      <Link to="/cabinet/items" className="btn btn-secondary">Мои записи</Link>
      <Link to="/cabinet/items/create" className="btn">+ Добавить запись</Link>
      <Link to="/cabinet/profile" className="btn btn-secondary">Профиль</Link>
      <Link to="/cabinet/change-password" className="btn btn-secondary">Смена пароля</Link>
      <button onClick={onLogout} className="btn btn-danger">Выйти</button>
    </div>
  );
}
