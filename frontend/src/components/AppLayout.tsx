
import { Outlet, useNavigate } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { useAuth } from '../auth/AuthContext';

export function AppLayout() {
  const { username, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      window.alert(
        'Не удалось связаться с сервером. Выход выполнен локально, но токен мог остаться действительным на сервере.'
      );
    } finally {
      navigate('/login', { replace: true });
    }
  };

  return (
    <>
      <header className="app-header">
        <span>{username}</span>
        <button type="button" onClick={handleLogout}>
          Выйти
        </button>
      </header>

      <Outlet />
      <BottomNav />
    </>
  );
}
