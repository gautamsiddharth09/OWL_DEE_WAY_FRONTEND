import { Link, NavLink } from 'react-router-dom';
import { Heart, ShoppingBag, UserRound } from 'lucide-react';
import { useSelector } from 'react-redux';
import BrandLogo from './BrandLogo';
import SearchBar from './SearchBar';
import LocationPicker from './LocationPicker';
import { t } from '../utils/i18n';

const links = [
  { to: '/category/food', label: 'Food' },
  { to: '/category/gadgets', label: 'Gadgets' },
  { to: '/category/interior', label: 'Interior' },
  { to: '/category/Others', label: 'Others' },
];

const Navbar = () => {
  const cartCount = useSelector((state) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0));
  const user = useSelector((state) => state.auth.user);
  const language = useSelector((state) => state.ui.language);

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
          <Link to={user ? '/account' : '/login'} className="flex items-center gap-1">
            <UserRound size={20} />
            <span className="hidden sm:inline">{user ? user.name.split(' ')[0] : t(language, 'login')}</span>
          </Link>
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
