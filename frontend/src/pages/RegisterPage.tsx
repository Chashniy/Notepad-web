import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../auth/AuthContext';

export function RegisterPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await apiFetch<{ token: string; username: string }>(
        '/api/auth/register',
        { method: 'POST', body: JSON.stringify({ username, password }) },
      );
      login(res.token, res.username);
      navigate('/notes');
    } catch (err) {
      setError('Не удалось зарегистрироваться');
    }
  };

  return (
    <form className="auth-form" onSubmit={submit}>
      <h1>Регистрация</h1>
      <input placeholder="Логин" value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" />
      <input type="password" placeholder="Пароль" value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" />
      {error && <p className="error">{error}</p>}
      <button type="submit">Создать аккаунт</button>
      <p>Уже есть аккаунт? <Link to="/login">Войти</Link></p>
    </form>
  );
}