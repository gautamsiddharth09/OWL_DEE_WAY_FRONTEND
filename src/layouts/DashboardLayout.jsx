import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';
import { Bell, BellRing, Boxes, ClipboardList, Heart, Image as ImageIcon, LayoutDashboard, LogOut, ShieldCheck, ShoppingBag, LifeBuoy, Users } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import NotificationBell from '../components/NotificationBell';
import ToastStack from '../components/ToastStack';
import { logout } from '../store/authSlice';
import { AdminFcmProvider } from '../contexts/AdminFcmContext';
import api from '../services/api';
import { pushToast } from '../store/uiSlice';

const DashboardLayout = ({ links, title }) => {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const isAdmin = title === 'Admin dashboard';
  const icons = {
    '/admin': LayoutDashboard,
    '/admin/orders': ClipboardList,
    '/admin/products': Boxes,
    '/admin/hero': ImageIcon,
    '/admin/support': LifeBuoy,
    '/admin/customers': Users,
    '/admin/notifications': Bell,
    '/admin/push-settings': BellRing,
    '/customer': LayoutDashboard,
    '/customer/orders': ShoppingBag,
    '/customer/wishlist': Heart,
  };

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
    <div className={`min-h-screen ${isAdmin ? 'bg-[#f5f6fa]' : 'bg-cream'}`}>
      <header className={`sticky top-0 z-30 flex items-center justify-between border-b px-4 py-3 sm:px-6 ${isAdmin ? 'border-white/10 bg-[#211b27] text-white shadow-lg' : 'border-beige bg-white'}`}>
        <div className="flex items-center gap-4">
          <BrandLogo compact />
          {isAdmin ? (
            <div className="hidden border-l border-white/15 pl-4 sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#efb840]">OWL DEE WAY</p>
              <p className="font-heading text-sm font-semibold text-white">Admin workspace</p>
            </div>
          ) : <p className="font-heading text-sm font-semibold text-brown">{title}</p>}
        </div>
        <div className="flex items-center gap-3 text-sm">
          <NotificationBell dark={isAdmin} />
          {isAdmin && (
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#efb840] text-xs font-bold text-[#211b27]">
              {user?.name?.trim().split(/\s+/).slice(-1)[0]?.slice(0, 1).toUpperCase() || 'A'}
            </span>
          )}
          <span className={isAdmin ? 'hidden text-white/85 sm:inline' : ''}>{user?.name}</span>
          <button
            className={isAdmin
              ? 'inline-flex items-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-white/90 transition hover:bg-white/10'
              : 'btn-outline py-1.5 text-xs'}
            onClick={signOut}
            disabled={loggingOut}
          >
            {isAdmin && <LogOut size={14} />}
            <span>{loggingOut ? 'Signing out…' : 'Logout'}</span>
          </button>
        </div>
      </header>
      <div className={`mx-auto flex max-w-[1480px] flex-col gap-5 p-4 sm:p-6 ${isAdmin ? 'xl:flex-row' : 'md:flex-row'}`}>
        <aside className={`h-fit w-full p-3 ${isAdmin ? 'rounded-2xl border border-[#ebeaf0] bg-white shadow-sm xl:sticky xl:top-24 xl:w-60' : 'card md:w-56'}`}>
          {isAdmin && (
            <div className="mb-3 hidden items-center gap-2 px-3 pt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#938c9b] xl:flex">
              <ShieldCheck size={14} /> Management
            </div>
          )}
          <nav className={`flex gap-1 overflow-x-auto ${isAdmin ? 'xl:flex-col' : 'md:flex-col'}`}>
            {links.map((link) => {
              const Icon = icons[link.to] || LayoutDashboard;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end
                  className={({ isActive }) =>
                    `flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isAdmin
                        ? isActive
                          ? 'bg-[#211b27] text-white shadow-md'
                          : 'text-[#615b68] hover:bg-[#f5f3f8] hover:text-[#211b27]'
                        : isActive
                          ? 'bg-beige font-semibold text-brown'
                          : 'text-ink/70'
                    }`
                  }
                >
                  {(isAdmin || title === 'User dashboard') && <Icon size={17} />}
                  {link.label}
                </NavLink>
              );
            })}
          </nav>
          {isAdmin && (
            <div className="mt-5 hidden rounded-xl bg-[#fbf7ed] p-3 xl:block">
              <p className="text-xs font-semibold text-brown">Local commerce, at a glance.</p>
              <p className="mt-1 text-[11px] leading-relaxed text-ink/60">Manage shops, orders and products from one place.</p>
            </div>
          )}
        </aside>
        <section className={`min-w-0 flex-1 ${isAdmin ? 'xl:pt-1' : ''}`}>
          {isAdmin ? <AdminFcmProvider><Outlet /></AdminFcmProvider> : <Outlet />}
        </section>
      </div>
      <ToastStack />
    </div>
  );
};

export default DashboardLayout;
