import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Activity,
  ArrowRight,
  Bell,
  CalendarDays,
  CircleAlert,
  ClipboardList,
  DollarSign,
  Package,
  Store,
  TrendingUp,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import { inr, statusLabel } from '../../utils/format';

const productCategories = [
  { value: 'food', label: 'Food' },
  { value: 'gadgets', label: 'Gadgets' },
  { value: 'interior', label: 'Interior' },
  { value: 'all_products', label: 'All Products' },
];

const categoryProductFields = {
  food: [
    { name: 'subcategory', label: 'Subcategory' },
    { name: 'foodType', label: 'Food type', type: 'select', options: ['Veg', 'Non-Veg'] },
    { name: 'weightQuantity', label: 'Weight / quantity', placeholder: 'e.g. 500 g, 1 pack' },
    { name: 'flavour', label: 'Flavour' },
  ],
  gadgets: [
    { name: 'subcategory', label: 'Subcategory' },
    { name: 'brand', label: 'Brand' },
    { name: 'modelNumber', label: 'Model number' },
    { name: 'color', label: 'Color' },
    { name: 'warranty', label: 'Warranty', placeholder: 'e.g. 1 year' },
    { name: 'ramStorage', label: 'RAM / storage', placeholder: 'e.g. 8 GB / 256 GB' },
    { name: 'keySpecifications', label: 'Key specifications', type: 'textarea' },
  ],
  interior: [
    { name: 'subcategory', label: 'Subcategory' },
    { name: 'material', label: 'Material' },
    { name: 'color', label: 'Color' },
    { name: 'dimensions', label: 'Dimensions (L × W × H)', placeholder: 'e.g. 120 × 60 × 75 cm' },
    { name: 'weight', label: 'Weight', placeholder: 'e.g. 12 kg' },
    { name: 'finish', label: 'Finish' },
    { name: 'roomType', label: 'Room type', placeholder: 'e.g. Living room' },
  ],
};

export const AdminHome = () => {
  const user = useSelector((state) => state.auth.user);
  const notes = useSelector((state) => state.ui.notifications);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await api.get('/admin/dashboard');
        if (active) setData(response.data.data);
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  const stats = data ? [
    { label: 'Total orders', value: data.totalOrders, note: 'All-time orders', icon: ClipboardList, color: 'bg-[#f0ebff] text-[#7755c4]' },
    { label: "Today's sales", value: inr(data.dailySales), note: 'Delivered today', icon: DollarSign, color: 'bg-[#e6f7ef] text-[#2b9461]' },
    { label: 'Total revenue', value: inr(data.totalRevenue), note: 'All-time delivered orders', icon: TrendingUp, color: 'bg-[#fff3df] text-[#d68b1f]' },
    { label: 'Monthly revenue', value: inr(data.monthlyRevenue), note: 'Delivered this month', icon: DollarSign, color: 'bg-[#e6f7ef] text-[#2b9461]' },
    { label: 'Customers', value: data.activeCustomers, note: 'Registered customers', icon: Users, color: 'bg-[#e8f4ff] text-[#4387c7]' },
    { label: 'Total products', value: data.products, note: 'Approved products', icon: Package, color: 'bg-[#f0ebff] text-[#7755c4]' },
    { label: 'Cancelled orders', value: data.cancelledOrders, note: 'Requires monitoring', icon: CircleAlert, color: 'bg-[#fff0ef] text-[#d9655c]' },
  ] : [];
  const categoryNames = { food: 'Food & Bakery', gadgets: 'Gadgets', interior: 'Home & Interior' };
  const maxShops = Math.max(1, ...(data?.shopsByCat || []).map((item) => item.count));
  const greetingName = user?.name?.toLowerCase().includes('admin')
    ? 'Admin'
    : user?.name?.trim().split(/\s+/)[0] || 'Admin';
  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#9a6b27]">
            <Activity size={14} /> Overview
          </div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#211b27]">Good day, {greetingName}</h1>
          <p className="mt-1 text-sm text-[#817b88]">Here’s what’s happening across your marketplace.</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-[#e9e7ed] bg-white px-3 py-2 text-xs font-medium text-[#716a78] shadow-sm">
          <CalendarDays size={15} /> {formattedDate}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-28 animate-pulse rounded-2xl border border-[#eceaf0] bg-white" />)
          : stats.map((stat) => (
            <article key={stat.label} className="rounded-2xl border border-[#eceaf0] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-[#817b88]">{stat.label}</p>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-[#211b27]">{stat.value}</p>
                </div>
                <span className={`grid h-10 w-10 place-items-center rounded-xl ${stat.color}`}><stat.icon size={19} /></span>
              </div>
              <p className="mt-2 text-[11px] text-[#9a95a0]">{stat.note}</p>
            </article>
          ))}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Could not load dashboard data: {error}
        </div>
      )}

      {data && (
        <>
          <div className="grid gap-5 2xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,0.8fr)]">
            <section className="overflow-hidden rounded-2xl border border-[#eceaf0] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#f0eef3] px-5 py-4">
                <div>
                  <h2 className="font-heading text-base font-semibold text-[#211b27]">Recent orders</h2>
                  <p className="mt-0.5 text-xs text-[#8d8794]">Latest marketplace activity</p>
                </div>
                <Link to="/admin/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-[#8b6429] hover:text-[#5d3c12]">
                  View all <ArrowRight size={14} />
                </Link>
              </div>
              {data.recentOrders?.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left">
                    <thead className="bg-[#faf9fb] text-[10px] uppercase tracking-wider text-[#96909c]">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Order</th>
                        <th className="px-5 py-3 font-semibold">Customer / Shop</th>
                        <th className="px-5 py-3 font-semibold">Status</th>
                        <th className="px-5 py-3 text-right font-semibold">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f1eff4]">
                      {data.recentOrders.slice(0, 6).map((order) => {
                        const statusClass = order.status === 'delivered'
                          ? 'bg-[#e8f6ee] text-[#328358]'
                          : order.status === 'cancelled'
                            ? 'bg-[#fff0ef] text-[#c85f57]'
                            : 'bg-[#fff5e4] text-[#a66e20]';
                        return (
                          <tr key={order._id} className="text-xs">
                            <td className="px-5 py-3.5 font-semibold text-[#3b3442]">{order.orderNumber}</td>
                            <td className="px-5 py-3.5">
                              <p className="font-medium text-[#3b3442]">{order.customer?.name || 'Customer'}</p>
                              <p className="mt-0.5 text-[#918a98]">{order.shop?.name || 'Shop'}</p>
                            </td>
                            <td className="px-5 py-3.5">
                              <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusClass}`}>
                                {statusLabel[order.status] || order.status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right font-semibold text-[#3b3442]">{inr(order.pricing?.total)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-sm text-[#8d8794]">No orders to show yet.</div>
              )}
            </section>

            <section className="rounded-2xl border border-[#eceaf0] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#f0eef3] px-5 py-4">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#fff3df] text-[#c58a2d]"><Bell size={16} /></span>
                  <div>
                    <h2 className="font-heading text-base font-semibold text-[#211b27]">Live notifications</h2>
                    <p className="text-[11px] text-[#8d8794]">Order and enquiry updates</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link to="/admin/notifications" className="rounded-lg border border-[#e7e2d9] px-2.5 py-1.5 text-[10px] font-semibold text-[#795a27] transition hover:bg-[#fff8e9]">
                    View all notifications
                  </Link>
                  <span className="rounded-full bg-[#f5f3f8] px-2 py-1 text-[10px] font-semibold text-[#726b79]">{notes.length}</span>
                </div>
              </div>
              <div className="divide-y divide-[#f1eff4] px-5">
                {notes.length === 0 && <p className="py-8 text-center text-xs text-[#8d8794]">You’re all caught up.</p>}
                {notes.slice(0, 5).map((note) => (
                  <div key={note._id} className="flex gap-3 py-3.5">
                    <span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${note.isRead ? 'bg-[#d5d1da]' : 'bg-[#e8a82f]'}`} />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#3b3442]">{note.title}</p>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#817b88]">{note.body}</p>
                      <p className="mt-1.5 text-[10px] text-[#aaa5af]">{new Date(note.createdAt).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <section className="rounded-2xl border border-[#eceaf0] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-heading text-base font-semibold text-[#211b27]">Shop categories</h2>
                  <p className="mt-0.5 text-xs text-[#8d8794]">Registered shops by category</p>
                </div>
                <Store size={18} className="text-[#aaa3b0]" />
              </div>
              <div className="mt-5 space-y-4">
                {(data.shopsByCat || []).map((category) => (
                  <div key={category._id}>
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="font-medium text-[#514a58]">{categoryNames[category._id] || category._id}</span>
                      <span className="text-[#8d8794]">{category.count} shops</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#f0eef3]">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#d6a64c] to-[#f0c974]" style={{ width: `${Math.max(6, (category.count / maxShops) * 100)}%` }} />
                    </div>
                  </div>
                ))}
                {!data.shopsByCat?.length && <p className="text-xs text-[#8d8794]">No shop data yet.</p>}
              </div>
            </section>

            <section className="rounded-2xl bg-gradient-to-br from-[#29222f] to-[#443448] p-5 text-white shadow-md">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#edc16c]">Quick actions</p>
              <h2 className="mt-1 font-heading text-xl font-semibold text-white">Keep your marketplace moving</h2>
              <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {[
                  { to: '/admin/orders', label: 'Review orders', icon: ClipboardList },
                  { to: '/admin/products', label: 'Manage products', icon: Package },
                ].map((action) => (
                  <Link key={action.to} to={action.to} className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.07] p-3 text-xs font-medium text-white transition hover:bg-white/[0.14]">
                    <span className="flex items-center gap-2"><action.icon size={15} className="text-[#edc16c]" />{action.label}</span>
                    <ArrowRight size={14} className="text-white/60" />
                  </Link>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3 text-[11px] text-white/65">
                <TrendingUp size={14} className="text-[#edc16c]" />
                {data.products} approved product listings are available across the marketplace.
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
};

export const AdminProducts = () => {
  const [items, setItems] = useState([]);
  const [files, setFiles] = useState([]);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [filePreviews, setFilePreviews] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const emptyForm = {
    id: '',
    category: 'food',
    shopCategory: 'food',
    name: '',
    description: '',
    subcategory: '',
    sku: '',
    price: '',
    mrp: '',
    stock: '0',
    unit: 'piece',
    attributes: {},
    images: [],
    isFeatured: false,
    isActive: true,
    customizable: false,
  };
  const [form, setForm] = useState(emptyForm);
  const detailCategory = form.category === 'all_products' ? form.shopCategory : form.category;
  const fields = categoryProductFields[detailCategory] || [];

  useEffect(() => {
    const previews = files.map((file) => URL.createObjectURL(file));
    setFilePreviews(previews);
    return () => previews.forEach((preview) => URL.revokeObjectURL(preview));
  }, [files]);

  const load = async () => {
    const productsRes = await api.get('/admin/products');
    setItems(productsRes.data.data.items);
  };
  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      let images = [...form.images];
      if (files.length) {
        const upload = new FormData();
        files.forEach((file) => upload.append('images', file));
        const uploaded = await api.post('/admin/products/images', upload);
        images = [...images, ...uploaded.data.data.images];
      }

      const attributes = Object.fromEntries(
        Object.entries(form.attributes)
          .filter(([key, value]) => key !== 'subcategory'
            && value != null
            && fields.some((field) => field.name === key)
            && String(value).trim() !== '')
          .map(([key, value]) => [key, String(value).trim()])
      );
      const payload = {
        ...form,
        shopCategory: detailCategory,
        images,
        sku: form.sku.trim(),
        attributes,
        price: Number(form.price),
        mrp: form.mrp ? Number(form.mrp) : undefined,
        stock: Number(form.stock),
      };
      delete payload.id;
      const res = form.id
        ? await api.put(`/admin/products/${form.id}`, payload)
        : await api.post('/admin/products', payload);
      setMessage(res.data.message);
      setForm(emptyForm);
      setFiles([]);
      setFileInputKey((key) => key + 1);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const edit = (product) => {
    setError('');
    setMessage('');
    setFiles([]);
    setForm({
      id: product._id,
      category: product.category || product.shop?.category || 'food',
      shopCategory: product.shop?.category || product.category || 'food',
      name: product.name || '',
      description: product.description || '',
      subcategory: product.subcategory || '',
      sku: product.sku || '',
      price: String(product.price ?? ''),
      mrp: product.mrp ? String(product.mrp) : '',
      stock: String(product.stock ?? 0),
      unit: product.unit || 'piece',
      attributes: product.attributes || {},
      images: product.images || [],
      isFeatured: Boolean(product.isFeatured),
      isActive: product.isActive !== false,
      customizable: Boolean(product.customizable),
    });
    setFileInputKey((key) => key + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (product) => {
    if (!window.confirm(`Delete "${product.name}" permanently?`)) return;
    setError('');
    try {
      await api.delete(`/admin/products/${product._id}`);
      setItems((current) => current.filter((item) => item._id !== product._id));
      if (form.id === product._id) {
        setForm(emptyForm);
        setFiles([]);
        setFileInputKey((key) => key + 1);
      }
      setMessage('Product deleted');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl">Product management</h1>
      {(error || message) && (
        <p className={`rounded-xl p-3 text-sm ${error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {error || message}
        </p>
      )}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(360px,0.9fr)_minmax(0,1.1fr)]">
        <form className="card space-y-3 p-4" onSubmit={save}>
          <h2 className="text-lg">{form.id ? 'Edit product' : 'Create product'}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-sm font-medium">
              <span>Category</span>
              <select
                required
                value={form.category}
                onChange={(event) => setForm((current) => ({
                  ...current,
                  category: event.target.value,
                  shopCategory: event.target.value === 'all_products'
                    ? current.shopCategory
                    : event.target.value,
                }))}
              >
                {productCategories.map((category) => (
                  <option key={category.value} value={category.value}>{category.label}</option>
                ))}
              </select>
            </label>
            {form.category === 'all_products' && (
              <label className="space-y-1 text-sm font-medium">
                <span>Catalog shop category</span>
                <select
                  required
                  value={form.shopCategory}
                  onChange={(event) => setForm((current) => ({
                    ...current,
                    shopCategory: event.target.value,
                  }))}
                >
                  {productCategories.filter((category) => category.value !== 'all_products').map((category) => (
                    <option key={category.value} value={category.value}>{category.label}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <input required placeholder="Product name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
          <textarea rows="3" placeholder="Description (optional)" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
          <div className="grid gap-3 sm:grid-cols-2">
            <input placeholder="SKU (optional)" value={form.sku} onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))} />
            <input required type="number" min="0" step="0.01" placeholder="Selling price (₹)" value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))} />
            <input type="number" min="0" step="0.01" placeholder="Regular price (₹, optional)" value={form.mrp} onChange={(event) => setForm((current) => ({ ...current, mrp: event.target.value }))} />
            <input required type="number" min="0" step="1" placeholder="Stock quantity" value={form.stock} onChange={(event) => setForm((current) => ({ ...current, stock: event.target.value }))} />
            <input placeholder="Unit label (optional)" value={form.unit} onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value }))} />
          </div>
          <div className="rounded-xl border border-ink/10 p-3">
            <h3 className="mb-3 text-sm font-semibold">
              {productCategories.find((category) => category.value === form.category)?.label} details
              <span className="ml-1 font-normal text-ink/50">(all optional)</span>
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {fields.map((field) => {
                const value = field.name === 'subcategory'
                  ? form.subcategory
                  : form.attributes[field.name] ?? '';
                const setValue = (nextValue) => {
                  if (field.name === 'subcategory') {
                    setForm((current) => ({ ...current, subcategory: nextValue }));
                  } else {
                    setForm((current) => ({
                      ...current,
                      attributes: { ...current.attributes, [field.name]: nextValue },
                    }));
                  }
                };
                return (
                  <label key={field.name} className="space-y-1 text-sm font-medium">
                    <span>{field.label}</span>
                    {field.type === 'select' ? (
                      <select value={value} onChange={(event) => setValue(event.target.value)}>
                        <option value="">Select (optional)</option>
                        {field.options.map((option) => <option key={option} value={option.toLowerCase()}>{option}</option>)}
                      </select>
                    ) : field.type === 'textarea' ? (
                      <textarea rows="2" placeholder={`${field.label} (optional)`} value={value} onChange={(event) => setValue(event.target.value)} />
                    ) : (
                      <input
                        type={field.type || 'text'}
                        min={field.min}
                        placeholder={`${field.placeholder || field.label} (optional)`}
                        value={value}
                        onChange={(event) => setValue(event.target.value)}
                      />
                    )}
                  </label>
                );
              })}
            </div>
          </div>
          <label className="block text-sm font-semibold">Product images (JPG, PNG, WebP · up to 5 total, 5 MB each)</label>
          <input
            key={fileInputKey}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            required={!form.images.length && !files.length}
            onChange={(event) => {
              const selected = Array.from(event.target.files || []);
              const invalid = form.images.length + files.length + selected.length > 5
                || selected.some((file) => file.size > 5 * 1024 * 1024);
              if (invalid) {
                setError('Select up to 5 images, each 5 MB or smaller.');
              } else if (selected.length) {
                setError('');
                setFiles((current) => [...current, ...selected]);
              }
              setFileInputKey((key) => key + 1);
            }}
          />
          {(form.images.length > 0 || files.length > 0) && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {form.images.map((image, index) => (
                <div key={`${image}-${index}`} className="relative">
                  <img src={image} alt={`Product ${index + 1}`} className="h-24 w-full rounded-lg object-cover" />
                  <button
                    type="button"
                    className="absolute right-1 top-1 rounded bg-white px-2 py-1 text-xs text-red-700 shadow"
                    onClick={() => setForm((current) => ({
                      ...current,
                      images: current.images.filter((_, imageIndex) => imageIndex !== index),
                    }))}
                  >
                    Remove
                  </button>
                </div>
              ))}
              {files.map((file, index) => (
                <div key={`${file.name}-${file.lastModified}-${index}`} className="relative">
                  <img src={filePreviews[index]} alt={file.name} className="h-24 w-full rounded-lg object-cover" />
                  <button
                    type="button"
                    className="absolute right-1 top-1 rounded bg-white px-2 py-1 text-xs text-red-700 shadow"
                    onClick={() => {
                      setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index));
                      setFileInputKey((key) => key + 1);
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
          {files.length > 0 && <p className="text-xs text-ink/60">Selected images will be uploaded and added to the images above.</p>}
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2"><input className="!h-4 !w-4 !shrink-0 !p-0" type="checkbox" checked={form.isFeatured} onChange={(event) => setForm({ ...form, isFeatured: event.target.checked })} /> Featured</label>
            <label className="flex items-center gap-2"><input className="!h-4 !w-4 !shrink-0 !p-0" type="checkbox" checked={form.customizable} onChange={(event) => setForm({ ...form, customizable: event.target.checked })} /> Customizable</label>
            <label className="flex items-center gap-2">
              <span>Product status</span>
              <select value={form.isActive ? 'active' : 'inactive'} onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.value === 'active' }))}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
          </div>
          <div className="flex gap-2">
            <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : form.id ? 'Save changes' : 'Create product'}</button>
            {form.id && <button type="button" className="btn-outline" onClick={() => { setForm(emptyForm); setFiles([]); setFileInputKey((key) => key + 1); }}>Cancel</button>}
          </div>
        </form>

        <div className="space-y-3">
          <h2 className="text-lg">Products ({items.length})</h2>
          {items.map((product) => (
            <article key={product._id} className="card flex flex-wrap items-center gap-3 p-3">
              <img src={product.images?.[0]} alt="" className="h-16 w-16 rounded-lg bg-beige object-cover" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{product.name}</p>
                <p className="text-sm">{productCategories.find((category) => category.value === product.category)?.label} · {product.shop?.name} · {inr(product.price)} · Stock: {product.stock} {product.unit}</p>
                {product.sku && <p className="text-xs text-ink/60">SKU: {product.sku}</p>}
                <p className="text-xs text-ink/60">{product.isActive && product.isApproved ? 'Live' : 'Inactive or pending approval'}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="btn-outline py-1 text-xs" onClick={() => edit(product)}>Edit</button>
                <button
                  className="btn-outline py-1 text-xs"
                  onClick={async () => {
                    try {
                      await api.patch(`/admin/products/${product._id}`, {
                        isApproved: !product.isApproved,
                        isActive: !product.isApproved,
                      });
                      await load();
                    } catch (err) {
                      setError(err.message);
                    }
                  }}
                >
                  {product.isApproved ? 'Unlist' : 'Approve'}
                </button>
                <button className="btn-outline py-1 text-xs text-red-700" onClick={() => remove(product)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
