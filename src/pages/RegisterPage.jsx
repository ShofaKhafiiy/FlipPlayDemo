import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AlertBanner from '../components/AlertBanner';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage, extractFieldErrors } from '../utils/errors';

export default function RegisterPage() {
  const { register, setSessionMessage } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const result = await register(form);
      if (result.token) {
        navigate('/vibe-grid', { replace: true });
      } else {
        setSessionMessage({
          type: 'success',
          text: 'Registrasi berhasil! Silakan login dengan akun baru Anda.',
        });
        navigate('/login', { replace: true });
      }
    } catch (error) {
      setFieldErrors(extractFieldErrors(error));
      setFormError(extractErrorMessage(error, 'Registrasi gagal. Periksa input Anda.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page" id="konten">
      <div className="ambient-orb ambient-orb--brass" data-depth="0.3" aria-hidden="true" />
      <div className="ambient-orb ambient-orb--ember" data-depth="0.22" aria-hidden="true" />
      <section className="auth-card" data-tilt>
        <p className="eyebrow">Buat Akun</p>
        <h1>Registrasi Akun</h1>
        <p className="auth-card__lede">
          Akun baru otomatis terdaftar dengan role user.
        </p>

        <AlertBanner
          type="error"
          message={formError}
          onClose={() => setFormError('')}
        />

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label className="field__label" htmlFor="name">
              Nama Lengkap
            </label>
            <input
              className="field__input"
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.name)}
              disabled={isSubmitting}
              required
            />
            {fieldErrors.name && <small className="field-error">{fieldErrors.name}</small>}
          </div>

          <div className="field">
            <label className="field__label" htmlFor="email">
              Email
            </label>
            <input
              className="field__input"
              id="email"
              name="email"
              type="email"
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

          <div className="field">
            <label className="field__label" htmlFor="password_confirmation">
              Konfirmasi Password
            </label>
            <input
              className="field__input"
              id="password_confirmation"
              name="password_confirmation"
              type="password"
              value={form.password_confirmation}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.password_confirmation)}
              disabled={isSubmitting}
              required
            />
            {fieldErrors.password_confirmation && (
              <small className="field-error">{fieldErrors.password_confirmation}</small>
            )}
          </div>

          <button type="submit" className="btn btn--brass btn--block" disabled={isSubmitting}>
            {isSubmitting ? 'Mendaftarkan...' : 'Daftar'}
          </button>
        </form>

        <p className="auth-footer">
          Sudah punya akun? <Link to="/login">Login di sini</Link>
        </p>
      </section>
    </main>
  );
}
