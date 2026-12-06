import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleLogin = (creds) => {
    try {
      login(creds);
      navigate(location.state?.from || '/');
    } catch (err) {
      setError(err.message);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email address');
    if (!form.password) return setError('Enter your password');
    handleLogin(form);
  };

  return (
    <form className="auth" onSubmit={submit} noValidate>
      <h1>Log in</h1>
      <p className="muted small-text">Access your tickets, wishlist, and live seat holds.</p>
      {error && <p className="error">{error}</p>}
      <label>
        Email
        <input
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          autoComplete="email"
        />
      </label>
      <label>
        Password
        <input
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          autoComplete="current-password"
        />
      </label>
      <button className="btn full">Log in</button>

      <div className="demo-box">
        <span className="muted small-text">Instant demo sign-in:</span>
        <div className="actions">
          <button
            type="button"
            className="btn ghost small"
            style={{ flex: 1 }}
            onClick={() => handleLogin({ email: 'user@showtime.com', password: 'user123' })}
          >
            Demo User
          </button>
          <button
            type="button"
            className="btn ghost small"
            style={{ flex: 1 }}
            onClick={() => handleLogin({ email: 'admin@showtime.com', password: 'admin123' })}
          >
            Demo Admin
          </button>
        </div>
      </div>

      <p className="muted small-text" style={{ marginTop: '1rem' }}>
        New here? <Link to="/register">Create an account</Link>
      </p>
    </form>
  );
}
