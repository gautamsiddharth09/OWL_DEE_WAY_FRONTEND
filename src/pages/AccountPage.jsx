import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../store/authSlice';
import { setLanguage } from '../store/uiSlice';
import api from '../services/api';
import { pushToast } from '../store/uiSlice';

const AccountPage = () => {
  const user = useSelector((state) => state.auth.user);
  const language = useSelector((state) => state.ui.language);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [referral, setReferral] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);
  useEffect(() => {
    if (user) api.get('/referral').then((res) => setReferral(res.data.data)).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="container-pad py-16 text-center">
        <h1>Your account</h1>
        <p className="mt-2 text-sm">Sign in to manage your profile, track orders and save favourites.</p>
        <Link to="/login" className="btn-primary mt-4">Login</Link>
      </div>
    );
  }

  const signOut = async () => {
    setLoggingOut(true);
    try {
      await api.post('/auth/logout');
      dispatch(logout());
      navigate('/');
    } catch (error) {
      dispatch(pushToast({ message: error.message }));
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="container-pad max-w-xl space-y-4 py-10">
      <h1 className="text-3xl">My Profile</h1>
      <div className="card flex items-center gap-4 p-5">
        {user.avatar ? (
          <img src={user.avatar} alt="" className="h-14 w-14 rounded-full object-cover" />
        ) : <span className="grid h-14 w-14 place-items-center rounded-full bg-beige text-brown"><span className="text-xl font-bold">{user.name?.charAt(0)?.toUpperCase()}</span></span>}
        <div className="min-w-0">
          <p className="truncate font-semibold text-brown">{user.name}</p>
          <p className="truncate text-sm text-ink/65">{user.email}</p>
          <p className="mt-0.5 text-xs capitalize text-ink/45">{user.role}</p>
        </div>
      </div>
      {referral && (
        <div className="card p-4">
          <p className="text-sm font-semibold">Referral code: {referral.code}</p>
          <p className="mt-1 text-xs text-ink/60">Reward points: {referral.rewardPoints}</p>
        </div>
      )}
      <div className="card divide-y divide-beige">
        {user.role === 'admin' ? (
          <Link className="block p-4" to="/admin/dashboard">Admin dashboard</Link>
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
        onClick={signOut}
        disabled={loggingOut}
      >
        {loggingOut ? 'Signing out…' : 'Logout'}
      </button>
    </div>
  );
};

export default AccountPage;
