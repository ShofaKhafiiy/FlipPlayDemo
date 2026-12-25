import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AlertBanner from '../components/AlertBanner';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage, extractFieldErrors } from '../utils/errors';

export default function LoginPage() {
  const { login, sessionMessage, clearSessionMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [routeNotice, setRouteNotice] = useState(location.state?.notice || null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastNoticeKey, setLastNoticeKey] = useState(location.key);

  if (location.key !== lastNoticeKey) {
    setLastNoticeKey(location.key);
    setRouteNotice(location.state?.notice || null);
  }

  const activeBanner = formError
    ? { type: 'error', text: formError }
    : sessionMessage || routeNotice;

  const dismissBanner = () => {
    setFormError('');
    setRouteNotice(null);
    clearSessionMessage();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});
    setRouteNotice(null);
    setIsSubmitting(true);

    try {
      const { user } = await login(form);
      const role = (user?.role || '').toLowerCase();
      if (role === 'creator' || role === 'admin') {
        navigate('/creator-studio', { replace: true });
      } else {
        navigate('/vibe-grid', { replace: true });
      }
    } catch (error) {
      setFieldErrors(extractFieldErrors(error));
      setFormError(extractErrorMessage(error, 'Email atau password salah.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page" id="konten">
      <div className="ambient-orb ambient-orb--brass" data-depth="0.3" aria-hidden="true" />
      <div className="ambient-orb ambient-orb--ember" data-depth="0.22" aria-hidden="true" />
      <section className="auth-card" data-tilt>
        <p className="eyebrow">Akses FlipPlay</p>
        <h1>Login FlipPlay</h1>
        <p className="auth-card__lede">
          Masuk untuk mengelola koleksi pribadi atau Creator Studio.
        </p>

        {activeBanner && (
          <AlertBanner
            type={activeBanner.type}
            message={activeBanner.text}
            onClose={dismissBanner}
          />
        )}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label className="field__label" htmlFor="email">
              Email
            </label>
            <input
              className="field__input"
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.email)}
              disabled={isSubmitting}
              required
            />
            {fieldErrors.email && <small className="field-error">{fieldErrors.email}</small>}
          </div>

          <div className="field">
            <label className="field__label" htmlFor="password">
              Password
            </label>
            <input
              className="field__input"
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.password)}
              disabled={isSubmitting}
              required
            />
            {fieldErrors.password && (
              <small className="field-error">{fieldErrors.password}</small>
            )}
          </div>

          <button type="submit" className="btn btn--brass btn--block" disabled={isSubmitting}>
            {isSubmitting ? 'Memproses Login...' : 'Login'}
          </button>
        </form>

        <p className="auth-footer">
          Belum punya akun? <Link to="/register">Daftar sekarang</Link>
        </p>
      </section>
    </main>
  );
}
