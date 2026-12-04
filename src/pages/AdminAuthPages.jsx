import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import api from '../services/api';
import { setCredentials } from '../store/authSlice';

const safeAdminPath = (path) => (
  (path === '/admin' || path?.startsWith('/admin/')) &&
  !path.startsWith('//') &&
  !path.includes('\\') &&
  !['/admin/login', '/admin/forgot-password', '/admin/reset-password'].includes(path.split('?')[0])
    ? path
    : '/admin/dashboard'
);

const AdminAuthCard = ({ title, description, children }) => (
  <main className="container-pad mx-auto flex min-h-screen max-w-lg flex-col justify-center py-10">
    <div className="mb-8 flex justify-center"><BrandLogo /></div>
    <section className="card border-t-4 border-[#efb840] p-6 sm:p-9" aria-labelledby="admin-auth-title">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9a6b27]">Administrator access</p>
      <h1 id="admin-auth-title" className="mt-2 font-heading text-3xl text-ink">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-ink/65">{description}</p>
      {children}
    </section>
  </main>
);

export const AdminLoginPage = () => {
  const [params] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, initialized } = useSelector((state) => state.auth);

  useEffect(() => {
    if (initialized && user?.role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [initialized, navigate, user]);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await api.post('/auth/admin/login', { email, password });
      const user = response.data.data.user;
      if (user.role !== 'admin') throw new Error('This account is not authorized for admin access.');
      dispatch(setCredentials({ user }));
      navigate(safeAdminPath(params.get('next')), { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminAuthCard title="Admin sign in" description="Sign in with your administrator email and password.">
      {params.get('signedOut') === '1' && (
        <p className="mt-5 rounded-xl border border-leaf/20 bg-[#edf6eb] px-4 py-3 text-sm font-medium text-leaf" role="status">
          You have been signed out securely.
        </p>
      )}
      <form className="mt-7 space-y-4" onSubmit={submit}>
        <div>
          <label htmlFor="admin-email" className="mb-2 block text-sm font-semibold text-ink">Admin email</label>
          <input id="admin-email" type="email" autoComplete="username" required maxLength="254" value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        <div>
          <label htmlFor="admin-password" className="mb-2 block text-sm font-semibold text-ink">Password</label>
          <div className="relative">
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              maxLength="128"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="pr-12"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 inline-flex items-center px-3 text-ink/55 hover:text-brown"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <div className="flex justify-end">
          <Link to="/admin/forgot-password" className="text-sm font-semibold text-brown underline underline-offset-2">Forgot password?</Link>
        </div>
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
        <button type="submit" className="btn-primary w-full" disabled={loading || !initialized}>
          {loading ? 'Signing in…' : 'Sign in to admin'}
        </button>
      </form>
    </AdminAuthCard>
  );
};

export const AdminForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const response = await api.post('/auth/admin/forgot-password', { email });
      setMessage(response.data.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminAuthCard title="Reset admin password" description="Enter the email address associated with your administrator account.">
      <form className="mt-7 space-y-4" onSubmit={submit}>
        <div>
          <label htmlFor="admin-reset-email" className="mb-2 block text-sm font-semibold text-ink">Admin email</label>
          <input id="admin-reset-email" type="email" autoComplete="email" required maxLength="254" value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        {message && <p className="text-sm text-emerald-700" role="status">{message}</p>}
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
        <button type="submit" className="btn-primary w-full" disabled={loading}>{loading ? 'Sending…' : 'Send reset link'}</button>
        <Link to="/admin/login" className="block text-center text-sm font-semibold text-brown underline underline-offset-2">Back to admin sign in</Link>
      </form>
    </AdminAuthCard>
  );
};

export const AdminResetPasswordPage = () => {
  const [params] = useSearchParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [complete, setComplete] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/admin/reset-password', { token: params.get('token'), password });
      setComplete(true);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminAuthCard title="Choose a new password" description="Use a strong password with at least 12 characters, including uppercase, lowercase, a number, and a symbol.">
      {complete ? (
        <div className="mt-7 space-y-4">
          <p className="text-sm text-emerald-700" role="status">Your admin password has been reset.</p>
          <Link to="/admin/login" className="btn-primary block w-full text-center">Continue to admin sign in</Link>
        </div>
      ) : (
        <form className="mt-7 space-y-4" onSubmit={submit}>
          <div>
            <label htmlFor="admin-new-password" className="mb-2 block text-sm font-semibold text-ink">New password</label>
            <input id="admin-new-password" type="password" autoComplete="new-password" minLength="12" maxLength="128" required value={password} onChange={(event) => setPassword(event.target.value)} />
          </div>
          <div>
            <label htmlFor="admin-confirm-password" className="mb-2 block text-sm font-semibold text-ink">Confirm password</label>
            <input id="admin-confirm-password" type="password" autoComplete="new-password" minLength="12" maxLength="128" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
          </div>
          {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={loading || !params.get('token')}>
            {loading ? 'Resetting…' : 'Reset password'}
          </button>
          {!params.get('token') && <p className="text-sm text-red-700" role="alert">This reset link is invalid or has expired.</p>}
        </form>
      )}
    </AdminAuthCard>
  );
};
