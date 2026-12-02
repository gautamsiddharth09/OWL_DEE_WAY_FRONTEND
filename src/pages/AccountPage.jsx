import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../store/authSlice';
import { setLanguage } from '../store/uiSlice';
import api from '../services/api';

const AccountPage = () => {
  const user = useSelector((state) => state.auth.user);
  const language = useSelector((state) => state.ui.language);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [referral, setReferral] = useState(null);
  useEffect(() => {
    if (user) api.get('/referral').then((res) => setReferral(res.data.data)).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="container-pad py-16 text-center">
        <h1>Your account</h1>
        <p className="mt-2 text-sm">Login with mobile OTP to track orders, save addresses and write reviews.</p>
        <Link to="/login" className="btn-primary mt-4">Login</Link>
      </div>
    );
  }

  return (
    <div className="container-pad max-w-xl space-y-4 py-10">
      <h1 className="text-3xl">{user.name}</h1>
      <p className="text-sm text-ink/70">{user.phone} · {user.role === 'admin' ? 'admin' : 'user'}</p>
      {referral && (
        <div className="card p-4">
          <p className="text-sm font-semibold">Referral code: {referral.code}</p>
          <p className="mt-1 text-xs text-ink/60">Reward points: {referral.rewardPoints}</p>
        </div>
      )}
      <div className="card divide-y divide-beige">
        {user.role === 'admin' ? (
          <Link className="block p-4" to="/admin">Admin dashboard</Link>
        ) : (
          <>
            <Link className="block p-4" to="/customer">User dashboard</Link>
            <Link className="block p-4" to="/orders">My orders</Link>
            <Link className="block p-4" to="/wishlist">Wishlist</Link>
            <Link className="block p-4" to="/requests">Custom requests</Link>
          </>
        )}
      </div>
      <div className="flex gap-2">
        <button className={language === 'en' ? 'btn-primary' : 'btn-outline'} onClick={() => dispatch(setLanguage('en'))}>English</button>
        <button className={language === 'hi' ? 'btn-primary' : 'btn-outline'} onClick={() => dispatch(setLanguage('hi'))}>हिन्दी</button>
      </div>
      <button
        className="btn-outline"
        onClick={() => {
          dispatch(logout());
          navigate('/');
        }}
      >
        Logout
      </button>
    </div>
  );
};

export default AccountPage;
