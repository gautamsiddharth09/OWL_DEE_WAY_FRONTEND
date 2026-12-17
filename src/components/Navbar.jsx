import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, Grid2X2, Heart, House, LogOut, ShoppingBag, Smartphone, UserRound, Utensils } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import BrandLogo from './BrandLogo';
import SearchBar from './SearchBar';
import LocationPicker from './LocationPicker';
import UserAvatar from './UserAvatar';
import { t } from '../utils/i18n';
import api from '../services/api';
import { logout } from '../store/authSlice';
import { pushToast } from '../store/uiSlice';
import NotificationBell from './NotificationBell';

const links = [
  { to: '/category/food', label: 'Food', Icon: Utensils },
  { to: '/category/gadgets', label: 'Gadgets', Icon: Smartphone },
  { to: '/category/interior', label: 'Interior', Icon: House },
  { to: '/search', label: 'All products', Icon: Grid2X2 },
];

const Navbar = () => {
  const cartCount = useSelector((state) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0));
  const user = useSelector((state) => state.auth.user);
  const language = useSelector((state) => state.ui.language);
  const [loggingOut, setLoggingOut] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const accountMenuRef = useRef(null);

  useEffect(() => {
    const closeAccountMenu = (event) => {
      const menu = accountMenuRef.current;
      if (menu && !menu.contains(event.target)) menu.open = false;
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape' && accountMenuRef.current?.open) {
        accountMenuRef.current.open = false;
        accountMenuRef.current.querySelector('summary')?.focus();
      }
    };

    document.addEventListener('pointerdown', closeAccountMenu);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeAccountMenu);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const signOut = async () => {
    setLoggingOut(true);
    try {
      await api.post('/auth/logout');
      dispatch(logout());
      navigate(user?.role === 'admin' ? '/admin/login?signedOut=1' : '/', { replace: true });
    } catch (error) {
      dispatch(pushToast({ message: error.message }));
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-brown/10 bg-white/80 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[1600px] items-center gap-2 px-3 py-1 sm:px-4 lg:px-6">
        <BrandLogo small />
        <div className="hidden lg:block">
          <LocationPicker />
        </div>
        <div className="hidden min-w-0 flex-1 lg:block">
          <SearchBar />
        </div>
        <nav className="ml-auto flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brown sm:gap-2">
          {user?.role === 'customer' && <NotificationBell />}
          <Link to="/wishlist" className="grid h-10 w-10 place-items-center rounded-xl transition hover:bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-brown" aria-label="Wishlist">
            <Heart size={20} />
          </Link>
          <Link to="/cart" className="relative grid h-10 w-10 place-items-center rounded-xl transition hover:bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-brown" aria-label="Cart">
            <ShoppingBag size={20} />
            {cartCount > 0 && (
              <span className="absolute right-0 top-0 grid h-5 min-w-5 -translate-y-1/4 translate-x-1/4 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
          {user ? (
            <details ref={accountMenuRef} className="group relative">
              <summary
                className="flex cursor-pointer list-none items-center gap-1.5 rounded-xl px-2 py-2 transition hover:bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-brown"
                aria-label="Open account menu"
                aria-haspopup="true"
              >
                <UserAvatar user={user} size="small" />
                <span className="hidden max-w-28 truncate sm:inline">{user.name.split(' ')[0]}</span>
                <ChevronDown size={14} className="hidden sm:block" />
              </summary>
              <div className="absolute right-0 top-full z-50 mt-2 w-52 rounded-2xl border border-beige bg-white p-2 text-sm shadow-card">
                <p className="truncate px-3 py-2 text-xs text-ink/55">{user.email}</p>
                <Link to="/account" onClick={(event) => { event.currentTarget.closest('details').open = false; }} className="block rounded-xl px-3 py-2.5 hover:bg-cream">My Profile</Link>
                <Link to="/orders" onClick={(event) => { event.currentTarget.closest('details').open = false; }} className="block rounded-xl px-3 py-2.5 hover:bg-cream">My Orders</Link>
                <Link to="/wishlist" onClick={(event) => { event.currentTarget.closest('details').open = false; }} className="block rounded-xl px-3 py-2.5 hover:bg-cream">Wishlist</Link>
                <button type="button" className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-red-700 hover:bg-red-50 disabled:opacity-50" onClick={signOut} disabled={loggingOut}>
                  <LogOut size={15} /> {loggingOut ? 'Signing out…' : 'Logout'}
                </button>
              </div>
            </details>
          ) : (
            <Link to="/login" className="inline-flex items-center gap-1.5 rounded-xl bg-brown px-3 py-2 text-white transition hover:bg-[#45200f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brown sm:px-4">
              <UserRound size={20} />
              <span className="hidden sm:inline">{t(language, 'login')}</span>
            </Link>
          )}
        </nav>
      </div>
      <div className="mx-auto hidden w-full max-w-[1600px] items-center gap-2 border-t border-beige/70 px-3 py-0.5 text-sm font-medium sm:px-4 lg:px-6 md:flex">
        {links.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/search'}
            className={({ isActive }) =>
              `inline-flex items-center gap-2 rounded-full px-3 py-1 transition ${
                isActive ? 'bg-cream font-semibold text-brown' : 'text-ink/65 hover:bg-cream hover:text-brown'
              }`
            }
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </div>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-1.5 px-3 pb-2 sm:px-4 lg:hidden">
        <div className="min-w-0 md:shrink-0">
          <LocationPicker compact />
        </div>
        <div className="min-w-0 flex-1">
          <SearchBar />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
