import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { apiRequest } from './api';
import Layout from './components/Layout';

import HomePage from './pages/HomePage';
import ItemsPage from './pages/ItemsPage';
import ItemDetailsPage from './pages/ItemDetailsPage';
import AboutPage from './pages/AboutPage';
import ContactsPage from './pages/ContactsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminPage from './pages/AdminPage';
import NotFound from './pages/NotFound';

import CabinetHomePage from './pages/CabinetHomePage';
import CabinetItemsPage from './pages/CabinetItemsPage';
import CabinetItemCreatePage from './pages/CabinetItemCreatePage';
import CabinetItemEditPage from './pages/CabinetItemEditPage';
import CabinetItemDeletePage from './pages/CabinetItemDeletePage';
import CabinetProfilePage from './pages/CabinetProfilePage';
import CabinetChangePasswordPage from './pages/CabinetChangePasswordPage';

function ProtectedRoute({ user, checking, children }) {
  if (checking) return <p>Проверка сессии...</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    apiRequest('/auth/me')
      .then(data => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  const handleLogout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch (e) {
      // игнорируем ошибку при выходе
    }
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Layout user={user} onLogout={handleLogout}>
        <Routes>
          {/* Публичные маршруты */}
          <Route path="/" element={<HomePage />} />
          <Route path="/items" element={<ItemsPage />} />
          <Route path="/items/:id" element={<ItemDetailsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/login" element={<LoginPage onLogin={setUser} />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Админ-панель (только для роли Admin) */}
          <Route path="/admin" element={
            <ProtectedRoute user={user} checking={checking}>
              {user?.role === 'Admin' ? <AdminPage /> : <Navigate to="/" replace />}
            </ProtectedRoute>
          } />

          {/* Защищённый личный кабинет */}
          <Route path="/cabinet" element={
            <ProtectedRoute user={user} checking={checking}>
              <CabinetHomePage user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          } />
          <Route path="/cabinet/items" element={
            <ProtectedRoute user={user} checking={checking}>
              <CabinetItemsPage onLogout={handleLogout} />
            </ProtectedRoute>
          } />
          <Route path="/cabinet/items/create" element={
            <ProtectedRoute user={user} checking={checking}>
              <CabinetItemCreatePage onLogout={handleLogout} />
            </ProtectedRoute>
          } />
          <Route path="/cabinet/items/edit/:id" element={
            <ProtectedRoute user={user} checking={checking}>
              <CabinetItemEditPage user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          } />
          <Route path="/cabinet/items/delete/:id" element={
            <ProtectedRoute user={user} checking={checking}>
              <CabinetItemDeletePage user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          } />
          <Route path="/cabinet/profile" element={
            <ProtectedRoute user={user} checking={checking}>
              <CabinetProfilePage onLogout={handleLogout} onUpdateUser={setUser} />
            </ProtectedRoute>
          } />
          <Route path="/cabinet/change-password" element={
            <ProtectedRoute user={user} checking={checking}>
              <CabinetChangePasswordPage onLogout={handleLogout} />
            </ProtectedRoute>
          } />

          {/* Страница 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
