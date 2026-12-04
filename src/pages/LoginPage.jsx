import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import GoogleAuthButton from '../components/GoogleAuthButton';
import api from '../services/api';
import { setCredentials } from '../store/authSlice';

const safeNextPath = (path) => (
  path?.startsWith('/') &&
  !path.startsWith('//') &&
  !path.includes('\\') &&
  !path.startsWith('/admin')
    ? path
    : null
);

const LoginPage = () => {
  const [params] = useSearchParams();
  const [step, setStep] = useState('email');
  const [mobileFlow, setMobileFlow] = useState('registration');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [resendCountdown, setResendCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, initialized } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!resendCountdown) return undefined;
    const timerId = window.setTimeout(() => setResendCountdown((current) => Math.max(0, current - 1)), 1000);
    return () => window.clearTimeout(timerId);
  }, [resendCountdown]);

  useEffect(() => {
    if (!initialized || !user) return;
    if (user.role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
    } else if (user.role === 'customer' && !(user.phone || user.mobileNumber)) {
      setMobileFlow('profile');
      setStep('mobile');
      setMessage('Add your mobile number to finish signing in.');
    } else if (user.role === 'customer') {
      navigate(safeNextPath(params.get('next')) || '/customer', { replace: true });
    }
  }, [initialized, navigate, params, user]);

  const finish = (user, destination) => {
    dispatch(setCredentials({ user }));
    const next = safeNextPath(params.get('next'));
    navigate(destination || next || (user.role === 'admin' ? '/admin/dashboard' : '/customer'), { replace: true });
  };

  const continueCustomerSignIn = (customer) => {
    if (!(customer.phone || customer.mobileNumber)) {
      dispatch(setCredentials({ user: customer }));
      setMobileFlow('profile');
      setStep('mobile');
      setMessage('Add your mobile number to finish signing in.');
      return;
    }
    finish(customer);
  };

  const sendOtp = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const response = await api.post('/auth/send-otp', { email });
      setEmail(response.data.data.email);
      setOtp('');
      setResendCountdown(response.data.data.resendAfterSeconds || 45);
      setStep('otp');
      setMessage(`We've emailed a 6-digit code to ${response.data.data.email}. Check your spam folder if it isn't there.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const response = await api.post('/auth/send-otp', { email });
      setResendCountdown(response.data.data.resendAfterSeconds || 45);
      setOtp('');
      setMessage(`We've emailed a new code to ${response.data.data.email}.`);
    } catch (requestError) {
      setError(requestError.message);
      const retryAfter = requestError.response?.data?.details?.retryAfterSeconds;
      if (retryAfter) setResendCountdown(retryAfter);
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const response = await api.post('/auth/verify-otp', { email, otp });
      const data = response.data.data;
      if (data.user) {
        continueCustomerSignIn(data.user);
      } else if (data.requiresMobileNumber) {
        setMobileFlow('registration');
        setStep('mobile');
        setMessage('Your email is verified. Add a mobile number to finish creating your account.');
      } else {
        throw new Error('Could not complete sign-in. Please try again.');
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const createCustomer = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mobileFlow === 'profile') {
        const response = await api.patch('/auth/me', { mobileNumber });
        finish(response.data.data.user);
      } else {
        const response = await api.post('/auth/register-customer', { mobileNumber });
        finish(response.data.data.user, '/customer');
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async (credential) => {
    setError('');
    setLoading(true);
    try {
      const response = await api.post('/auth/google', { credential });
      continueCustomerSignIn(response.data.data.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-pad mx-auto flex min-h-[65vh] max-w-lg items-center justify-center py-10 sm:py-14">
      <section className="card w-full overflow-hidden border-t-4 border-leaf p-6 sm:p-10" aria-labelledby="login-title">
        <h1 id="login-title" className="font-heading text-3xl text-ink">Sign in</h1>
        <p className="mt-2 text-sm leading-5 text-ink/65">
          New or returning, sign in with a code to shop and see your orders.
        </p>

        {step === 'email' && (
          <>
            <div className={`mt-7 ${loading ? 'pointer-events-none opacity-60' : ''}`}>
              <GoogleAuthButton onCredential={signInWithGoogle} onError={setError} />
            </div>

            <div className="my-6 flex items-center gap-3 text-xs font-semibold text-ink/50">
              <span className="h-px flex-1 bg-beige" />
              OR
              <span className="h-px flex-1 bg-beige" />
            </div>
          </>
        )}

        {step === 'email' && (
          <form className="space-y-4" onSubmit={sendOtp}>
            <div>
              <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="login-email">
                Email address <span aria-hidden="true">*</span>
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                maxLength="254"
                required
                autoFocus
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
            <button type="submit" className="btn-primary w-full uppercase" disabled={loading}>
              {loading ? 'Sending code…' : 'Continue'}
            </button>
            <p className="px-1 text-center text-xs leading-5 text-ink/55">
              We’ll send you a 6-digit code. By continuing you agree to our{' '}
              <Link to="/terms" className="font-medium text-brown underline underline-offset-2">Terms of use</Link>
              {' '}and{' '}
              <Link to="/privacy" className="font-medium text-brown underline underline-offset-2">Privacy policy</Link>.
            </p>
          </form>
        )}

        {step === 'otp' && (
          <form className="space-y-4" onSubmit={verifyOtp}>
            <p className="text-sm leading-5 text-ink/65" role="status">
              {message || <>We’ve emailed a 6-digit code to <strong className="break-all text-ink">{email}</strong>. Check your spam folder if it isn’t there.</>}
            </p>
            <div>
              <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="login-otp">
                6-digit code <span aria-hidden="true">*</span>
              </label>
              <input
                id="login-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength="6"
                minLength="6"
                required
                autoFocus
                className="text-center text-xl tracking-[0.45em]"
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
              />
            </div>
            {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
            <button type="submit" className="btn-primary w-full uppercase" disabled={loading || otp.length !== 6}>
              {loading ? 'Verifying…' : 'Continue'}
            </button>
            <div className="flex items-center justify-between gap-3 text-sm font-semibold">
              <button
                type="button"
                className="text-ink/55 disabled:cursor-not-allowed"
                onClick={resendOtp}
                disabled={loading || resendCountdown > 0}
              >
                {resendCountdown ? `Resend in ${resendCountdown}s` : 'Resend code'}
              </button>
              <button
                type="button"
                className="text-leaf"
                onClick={() => { setStep('email'); setError(''); setMessage(''); setOtp(''); }}
              >
                Change email
              </button>
            </div>
          </form>
        )}

        {step === 'mobile' && (
          <form className="space-y-4" onSubmit={createCustomer}>
            <p className="text-sm leading-5 text-ink/65" role="status">
              {email ? <>Verified email: <strong className="break-all text-ink">{email}</strong></> : message}
            </p>
            <div>
              <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="register-mobile">
                Mobile number <span aria-hidden="true">*</span>
              </label>
              <input
                id="register-mobile"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                pattern="[6-9][0-9]{9}"
                maxLength="10"
                minLength="10"
                placeholder="10-digit mobile number"
                required
                autoFocus
                value={mobileNumber}
                onChange={(event) => setMobileNumber(event.target.value.replace(/\D/g, '').slice(0, 10))}
              />
              <p className="mt-1.5 text-xs text-ink/55">No mobile OTP is required.</p>
            </div>
            {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
            <button type="submit" className="btn-primary w-full uppercase" disabled={loading || mobileNumber.length !== 10}>
              {loading ? (mobileFlow === 'profile' ? 'Saving…' : 'Creating account…') : 'Continue'}
            </button>
          </form>
        )}
        <p className="mt-7 border-t border-beige pt-5 text-center text-xs text-ink/55">
          Administrator?{' '}
          <Link to="/admin/login" className="font-semibold text-brown underline underline-offset-2 hover:text-leaf">
            Admin Login
          </Link>
        </p>
      </section>
    </div>
  );
};

export default LoginPage;
