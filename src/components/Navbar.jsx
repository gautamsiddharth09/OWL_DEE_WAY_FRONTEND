import { Link, NavLink } from 'react-router-dom';
import { ChevronDown, Heart, LogOut, ShoppingBag, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import BrandLogo from './BrandLogo';
import SearchBar from './SearchBar';
import LocationPicker from './LocationPicker';
import { t } from '../utils/i18n';
import api from '../services/api';
import { logout } from '../store/authSlice';
import { pushToast } from '../store/uiSlice';
import NotificationBell from './NotificationBell';

const links = [
  { to: '/category/food', label: 'Food' },
  { to: '/category/gadgets', label: 'Gadgets' },
  { to: '/category/interior', label: 'Interior' },
  { to: '/search', label: 'All products' },
];

const Navbar = () => {
  const cartCount = useSelector((state) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0));
  const user = useSelector((state) => state.auth.user);
  const language = useSelector((state) => state.ui.language);
  const [loggingOut, setLoggingOut] = useState(false);
  const dispatch = useDispatch();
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
    } catch (error) {
      dispatch(pushToast({ message: error.message }));
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-beige bg-white/95 backdrop-blur">
      <div className="container-pad flex items-center gap-3 py-3">
        <BrandLogo />
        <div className="hidden lg:block">
          <LocationPicker />
        </div>
        <div className="hidden flex-1 md:block">
          <SearchBar />
        </div>
        <nav className="ml-auto flex items-center gap-3 text-sm font-semibold text-brown">
          {user?.role === 'customer' && <NotificationBell />}
          <Link to="/wishlist" className="hidden sm:block" aria-label="Wishlist">
            <Heart size={20} />
          </Link>
          <Link to="/cart" className="relative" aria-label="Cart">
            <ShoppingBag size={20} />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[10px] text-ink">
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
                {user.avatar ? (
                  <img src={user.avatar} alt="" className="h-7 w-7 rounded-full object-cover" />
                ) : <UserRound size={20} />}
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
            <Link to="/login" className="flex items-center gap-1">
              <UserRound size={20} />
              <span className="hidden sm:inline">{t(language, 'login')}</span>
            </Link>
          )}
        </nav>
      </div>
      <div className="container-pad hidden items-center gap-6 border-t border-beige py-2 text-sm font-medium md:flex">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `pb-1 ${isActive ? 'border-b-2 border-gold text-brown' : 'text-ink/70 hover:text-brown'}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </div>
      <div className="container-pad pb-3 md:hidden">
        <div className="mb-2">
          <LocationPicker compact />
        </div>
        <SearchBar />
      </div>
    </header>
  );
};

export default Navbar;
