import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { setCredentials } from '../store/authSlice';
import { pushToast } from '../store/uiSlice';

const LoginPage = () => {
  const [mode, setMode] = useState('otp');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const finish = (data) => {
    dispatch(setCredentials(data));
    const role = data.user.role;
    if (role === 'admin') navigate('/admin');
    else if (role === 'customer') navigate(params.get('next') || '/customer');
    else navigate(params.get('next') || '/account');
  };

  const sendOtp = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/otp', { phone, name });
      setSent(true);
      dispatch(pushToast({ type: 'success', message: `OTP: ${res.data.data.demoOtp || 'sent'}` }));
    } catch (error) {
      dispatch(pushToast({ message: error.message }));
    } finally {
      setLoading(false);
    }
  };

  const verify = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/otp/verify', { phone, code, name });
      finish(res.data.data);
    } catch (error) {
      dispatch(pushToast({ message: error.message }));
    } finally {
      setLoading(false);
    }
  };

  const passwordLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { phone, password });
      finish(res.data.data);
    } catch (error) {
      dispatch(pushToast({ message: error.message }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-pad max-w-md py-12">
      <div className="card p-6">
        <h1 className="text-2xl">Welcome back</h1>
        <p className="mt-1 text-sm text-ink/70">Use OTP for customers, or password for the admin demo account.</p>
        <div className="mt-4 flex gap-2">
          <button className={mode === 'otp' ? 'btn-primary' : 'btn-outline'} onClick={() => setMode('otp')}>OTP</button>
          <button className={mode === 'password' ? 'btn-primary' : 'btn-outline'} onClick={() => setMode('password')}>Password</button>
        </div>
        {mode === 'otp' ? (
          <form className="mt-4 space-y-3" onSubmit={sent ? verify : sendOtp}>
            <input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
            <input placeholder="10-digit mobile" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            {sent && <input placeholder="OTP (dev: 123456)" value={code} onChange={(e) => setCode(e.target.value)} required />}
            <button className="btn-primary w-full" disabled={loading}>{sent ? 'Verify OTP' : 'Send OTP'}</button>
          </form>
        ) : (
          <form className="mt-4 space-y-3" onSubmit={passwordLogin}>
            <input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button className="btn-primary w-full" disabled={loading}>Login</button>
          </form>
        )}
        <p className="mt-4 text-xs text-ink/60">
          Demo: Customer 9876543210 / Customer@123 · Admin 9999999999 / Admin@123 · OTP 123456
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
