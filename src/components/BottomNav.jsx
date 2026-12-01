import { NavLink } from 'react-router-dom';
import { Home, Search, ShoppingBag, UserRound } from 'lucide-react';
import { useSelector } from 'react-redux';

const BottomNav = () => {
  const count = useSelector((state) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0));
  const itemClass = ({ isActive }) =>
    `flex flex-1 flex-col items-center gap-1 py-2 text-[11px] ${isActive ? 'text-gold' : 'text-white/80'}`;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-white/10 bg-brown pb-[env(safe-area-inset-bottom)] md:hidden">
      <NavLink to="/" className={itemClass} end>
        <Home size={18} />
        Home
      </NavLink>
      <NavLink to="/search" className={itemClass}>
        <Search size={18} />
        Search
      </NavLink>
      <NavLink to="/cart" className={itemClass}>
        <span className="relative">
          <ShoppingBag size={18} />
          {count > 0 && (
            <span className="absolute -right-2 -top-1 rounded-full bg-gold px-1 text-[9px] text-ink">{count}</span>
          )}
        </span>
        Cart
      </NavLink>
      <NavLink to="/account" className={itemClass}>
        <UserRound size={18} />
        Profile
      </NavLink>
    </nav>
  );
};

export default BottomNav;
