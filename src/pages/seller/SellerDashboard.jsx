import { useEffect, useState } from 'react';
import api from '../../services/api';
import ReviewRatingSummary from '../../components/ReviewRatingSummary';
import { inr, statusLabel } from '../../utils/format';

export const SellerHome = () => {
  const [stats, setStats] = useState(null);
  const [shop, setShop] = useState(null);
  useEffect(() => {
    api.get('/seller/stats').then((res) => setStats(res.data.data));
    api.get('/seller/shop').then((res) => setShop(res.data.data.shop));
  }, []);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl">{shop?.name || 'Your shop'}</h1>
      <p className="text-sm text-ink/70">Status: {shop?.verificationStatus} {shop?.isVerified ? '· Verified' : '· Pending admin approval'}</p>
      <div className="grid gap-3 sm:grid-cols-4">
        {stats && ['totalOrders', 'delivered', 'cancelled', 'sales'].map((key) => (
          <div key={key} className="card p-4">
            <p className="text-xs uppercase text-ink/50">{key}</p>
            <p className="mt-2 font-heading text-2xl text-brown">{key === 'sales' ? inr(stats[key]) : stats[key]}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SellerProducts = () => {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: '', price: '', stock: 10, description: '', images: '', subcategory: '' });
  const load = () => api.get('/seller/products').then((res) => setItems(res.data.data.items));
  useEffect(() => { load(); }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div className="space-y-3">
        {items.map((item) => (
          <article key={item._id} className="card flex justify-between p-4">
            <div>
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm">{inr(item.price)} · stock {item.stock}</p>
            </div>
            <p className="text-xs">{item.isApproved ? 'Live' : 'Pending'}</p>
          </article>
        ))}
      </div>
      <form
        className="card space-y-2 p-4"
        onSubmit={async (e) => {
          e.preventDefault();
          await api.post('/seller/products', {
            ...form,
            price: Number(form.price),
            stock: Number(form.stock),
            images: form.images ? [form.images] : [],
          });
          setForm({ name: '', price: '', stock: 10, description: '', images: '', subcategory: '' });
          load();
        }}
      >
        <h2 className="text-lg">Add product</h2>
        <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
        <input placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
        <input placeholder="Subcategory" value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value })} />
        <input placeholder="Image URL" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} />
        <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="btn-primary w-full">Save</button>
      </form>
    </div>
  );
};

export const SellerOrders = () => {
  const [items, setItems] = useState([]);
  const load = () => api.get('/seller/orders').then((res) => setItems(res.data.data.items));
  useEffect(() => { load(); }, []);
  const nextStatus = {
    seller_notified: 'accepted',
    accepted: 'preparing',
    preparing: 'ready',
    ready: 'out_for_delivery',
    out_for_delivery: 'delivered',
  };

  return (
    <div className="space-y-3">
      {items.map((order) => (
        <article key={order._id} className="card p-4">
          <div className="flex justify-between">
            <p className="font-heading text-brown">{order.orderNumber}</p>
            <p>{statusLabel[order.status]}</p>
          </div>
          <p className="text-sm">{order.customer?.name} · {order.customer?.phone}</p>
          <p className="text-sm">{inr(order.pricing.total)}</p>
          {nextStatus[order.status] && (
            <button
              className="btn-primary mt-3 text-xs"
              onClick={async () => {
                await api.patch(`/orders/${order._id}/status`, { status: nextStatus[order.status] });
                load();
              }}
            >
              Mark {statusLabel[nextStatus[order.status]]}
            </button>
          )}
        </article>
      ))}
    </div>
  );
};

export const SellerRequests = () => {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get('/seller/requests').then((res) => setItems(res.data.data.items));
  }, []);
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <article key={item._id} className="card p-4">
          <h3>{item.title}</h3>
          <p className="text-sm">{item.description}</p>
          <form
            className="mt-3 flex gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = new FormData(e.target);
              await api.post(`/seller/requests/${item._id}/quote`, {
                price: Number(form.get('price')),
                note: form.get('note'),
              });
            }}
          >
            <input name="price" placeholder="Price" />
            <input name="note" placeholder="Note" />
            <button className="btn-secondary">Quote</button>
          </form>
        </article>
      ))}
    </div>
  );
};

export const SellerReviews = () => {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get('/seller/reviews').then((res) => setItems(res.data.data.items));
  }, []);
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <article key={item._id} className="card p-4">
          <p className="font-semibold">{item.product?.name} · {item.rating}★</p>
          <p className="text-sm">{item.comment}</p>
          <ReviewRatingSummary review={item} />
        </article>
      ))}
    </div>
  );
};
