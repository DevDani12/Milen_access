import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext.jsx';

export default function AdminLogin() {
  const { admin, login } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (admin) return <Navigate to="/admin" replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form.identifier, form.password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="card admin-login">
        <h1>Admin sign in</h1>
        <p>Milen Accessories dashboard</p>
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Username or email</label>
            <input
              required
              autoFocus
              autoComplete="username"
              placeholder="admin"
              value={form.identifier}
              onChange={set('identifier')}
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              required
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={form.password}
              onChange={set('password')}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%', marginTop: 6 }}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="small muted" style={{ marginTop: 18 }}>
          <Link to="/">← Back to store</Link>
        </p>
      </div>
    </div>
  );
}