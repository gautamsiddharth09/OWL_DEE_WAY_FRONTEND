import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { ArrowRight, Heart, PackageCheck, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { formatWhen, inr, orderStatusOf, statusLabel } from '../../utils/format';

const terminalStatuses = new Set(['DELIVERED', 'CANCELLED', 'REJECTED']);

const CustomerHome = () => {
  const user = useSelector((state) => state.auth.user);
  const [orders, setOrders] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      const results = await Promise.allSettled([
        api.get('/orders/mine'),
        api.get('/wishlist'),
      ]);
      if (!active) return;

      const [ordersResult, wishlistResult] = results;
      if (ordersResult.status === 'fulfilled') {
        setOrders(ordersResult.value.data.data.items || []);
      } else {
        setError(ordersResult.reason.message || 'Could not load your orders.');
      }
      if (wishlistResult.status === 'fulfilled') {
        setWishlistCount(wishlistResult.value.data.data.items?.length || 0);
      }
      const failures = results
        .filter((result) => result.status === 'rejected')
        .map((result) => result.reason.message || 'Could not load dashboard data.');
      if (failures.length) {
        setError(failures.join(' '));
      }
      setLoading(false);
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const activeOrders = orders.filter((order) => !terminalStatuses.has(orderStatusOf(order)));
  const recentOrders = orders.slice(0, 3);
  const stats = [
    { label: 'Total orders', value: orders.length, icon: ShoppingBag, to: '/customer/orders' },
    { label: 'In progress', value: activeOrders.length, icon: PackageCheck, to: '/customer/orders' },
    { label: 'Wishlist items', value: wishlistCount, icon: Heart, to: '/customer/wishlist' },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-[#211b27] p-6 text-white sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#efb840]">Your account</p>
        <h1 className="mt-2 font-heading text-2xl font-semibold sm:text-3xl">
          Welcome back, {user?.name || 'there'}
        </h1>
        <p className="mt-2 max-w-xl text-sm text-white/70">
          Keep track of your purchases, follow deliveries, and revisit your saved products.
        </p>
        <Link to="/search" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#efb840] px-4 py-2.5 text-sm font-semibold text-[#211b27]">
          Continue shopping <ArrowRight size={16} />
        </Link>
      </section>

      <section className="card grid gap-4 p-4 sm:grid-cols-3 sm:p-5" aria-label="Customer profile">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Email</p>
          <p className="mt-1 truncate text-sm font-medium text-brown">{user?.email || '—'}</p>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Mobile number</p>
          <p className="mt-1 truncate text-sm font-medium text-brown">{user?.mobileNumber || user?.phone || '—'}</p>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Customer ID</p>
          <p className="mt-1 truncate text-sm font-medium text-brown">{user?.customerId || '—'}</p>
        </div>
      </section>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <section className="grid gap-3 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, to }) => (
          <Link key={label} to={to} className="card flex items-center justify-between p-4 transition hover:-translate-y-0.5 hover:shadow-md">
            <div>
              <p className="text-sm text-ink/60">{label}</p>
              <p className="mt-1 font-heading text-2xl font-semibold text-brown">
                {loading ? '…' : value}
              </p>
            </div>
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-beige text-brown">
              <Icon size={20} />
            </span>
          </Link>
        ))}
      </section>

      <section className="card p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-semibold text-brown">Recent orders</h2>
            <p className="mt-1 text-sm text-ink/60">Check the latest status and delivery progress.</p>
          </div>
          <Link to="/customer/orders" className="shrink-0 text-sm font-semibold text-leaf hover:underline">
            View all
          </Link>
        </div>

        {loading ? (
          <p className="mt-5 text-sm text-ink/60">Loading your orders…</p>
        ) : recentOrders.length ? (
          <div className="mt-4 divide-y divide-beige">
            {recentOrders.map((order) => {
              const status = orderStatusOf(order);
              return (
                <Link
                  key={order._id}
                  to={`/orders/${order._id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-1 last:pb-1"
                >
                  <div>
                    <p className="font-semibold text-brown">{order.orderNumber}</p>
                    <p className="mt-1 text-xs text-ink/60">
                      {formatWhen(order.createdAt)}{order.shop?.name ? ` · ${order.shop.name}` : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{inr(order.pricing?.total)}</p>
                    <span className="mt-1 inline-block rounded-full bg-beige px-2.5 py-1 text-xs font-medium text-brown">
                      {statusLabel[status] || status}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="mt-5 rounded-xl bg-cream p-5 text-center">
            <p className="font-medium text-brown">No orders yet</p>
            <p className="mt-1 text-sm text-ink/60">Your orders and their tracking updates will appear here.</p>
            <Link to="/search" className="btn-primary mt-4 inline-flex">Explore products</Link>
          </div>
        )}
      </section>
    </div>
  );
};

export default CustomerHome;
