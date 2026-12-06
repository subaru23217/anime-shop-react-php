import { NavLink } from 'react-router-dom';

export default function Header({ user, onLogout }) {
  return (
    <header className="header">
      <div className="container header-inner">
        <NavLink to="/" className="logo">⛩️ ANIME DROP</NavLink>
        <nav className="nav">
          <NavLink to="/">Главная</NavLink>
          <NavLink to="/items">Каталог</NavLink>
          <NavLink to="/about">О проекте</NavLink>
          <NavLink to="/contacts">Контакты</NavLink>

          {user ? (
            <>
              {user.role === 'Admin' && <NavLink to="/admin">Админ-панель</NavLink>}
              <NavLink to="/cabinet">Личный кабинет ({user.name})</NavLink>
              <button onClick={onLogout} className="btn btn-secondary">Выйти</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Войти</NavLink>
              <NavLink to="/register" className="btn">Регистрация</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
