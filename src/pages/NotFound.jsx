import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '60px 0' }}>
      <h1 style={{ fontSize: '56px', color: '#ff3b6b' }}>404</h1>
      <p style={{ margin: '12px 0 24px', color: '#a0a0b0' }}>Страница не найдена</p>
      <Link to="/" className="btn">Вернуться на главную</Link>
    </div>
  );
}
