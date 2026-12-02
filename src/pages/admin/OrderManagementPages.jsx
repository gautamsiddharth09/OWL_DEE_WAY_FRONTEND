import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Download, Search } from 'lucide-react';
import api from '../../services/api';
import { formatWhen, inr, orderStatusOf, statusLabel } from '../../utils/format';

const STATUS_FILTERS = [
  ['All orders', ''],
  ['New orders', 'NEW_ORDER'],
  ['Pending', 'PENDING'],
  ['Confirmed', 'CONFIRMED'],
  ['Processing', 'PROCESSING'],
  ['Packed', 'PACKED'],
  ['Shipped', 'SHIPPED'],
  ['Out for delivery', 'OUT_FOR_DELIVERY'],
  ['Delivery failed', 'DELIVERY_FAILED'],
  ['Delivered', 'DELIVERED'],
  ['Cancelled / rejected', 'CANCELLED'],
  ['Returns', 'RETURNS'],
  ['Refunds', 'REFUNDS'],
];

const STATUS_CARDS = [
  ['Total Orders', 'total', ''],
  ['New Orders', 'newOrders', 'NEW_ORDER'],
  ['Pending', 'pending', 'PENDING'],
  ['Confirmed', 'confirmed', 'CONFIRMED'],
  ['Processing', 'processing', 'PROCESSING'],
  ['Packed', 'packed', 'PACKED'],
  ['Shipped', 'shipped', 'SHIPPED'],
  ['Out for Delivery', 'outForDelivery', 'OUT_FOR_DELIVERY'],
  ['Delivery Failed', 'deliveryFailed', 'DELIVERY_FAILED'],
  ['Delivered', 'delivered', 'DELIVERED'],
  ['Cancelled', 'cancelled', 'CANCELLED'],
  ['Return Requests', 'returns', 'RETURNS'],
  ['Refund Requests', 'refunds', 'REFUNDS'],
];

const ORDER_TRANSITIONS = {
  NEW_ORDER: ['CONFIRMED', 'REJECTED'],
  PENDING: ['CONFIRMED', 'REJECTED'],
  CONFIRMED: ['PROCESSING'],
  PROCESSING: ['PACKED'],
  PACKED: ['SHIPPED'],
  SHIPPED: ['OUT_FOR_DELIVERY'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'DELIVERY_FAILED'],
  DELIVERY_FAILED: ['OUT_FOR_DELIVERY', 'CANCELLED'],
  RETURN_REQUESTED: ['RETURN_APPROVED'],
  RETURN_APPROVED: ['RETURNED'],
  RETURNED: ['REFUND_INITIATED'],
  REFUND_INITIATED: ['REFUNDED'],
};

const STATUS_STYLE = {
  NEW_ORDER: 'bg-blue-50 text-blue-700',
  PENDING: 'bg-amber-50 text-amber-700',
  CONFIRMED: 'bg-indigo-50 text-indigo-700',
  PROCESSING: 'bg-violet-50 text-violet-700',
  PACKED: 'bg-purple-50 text-purple-700',
  SHIPPED: 'bg-cyan-50 text-cyan-700',
  OUT_FOR_DELIVERY: 'bg-orange-50 text-orange-700',
  DELIVERED: 'bg-green-50 text-green-700',
  CANCELLED: 'bg-red-50 text-red-700',
  REJECTED: 'bg-red-50 text-red-700',
  DELIVERY_FAILED: 'bg-red-50 text-red-700',
  RETURN_REQUESTED: 'bg-amber-50 text-amber-700',
  RETURN_APPROVED: 'bg-teal-50 text-teal-700',
  RETURNED: 'bg-slate-100 text-slate-700',
  REFUND_INITIATED: 'bg-pink-50 text-pink-700',
  REFUNDED: 'bg-green-50 text-green-700',
};

const StatusBadge = ({ status }) => (
  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[status] || 'bg-slate-100 text-slate-700'}`}>
    {statusLabel[status] || status}
  </span>
);

const OrderManagement = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const selectedStatus = searchParams.get('status') || '';

  const params = useMemo(() => ({
    page,
    limit: 15,
    status: selectedStatus || undefined,
    paymentStatus: searchParams.get('paymentStatus') || undefined,
    from: searchParams.get('from') || undefined,
    to: searchParams.get('to') || undefined,
    sort: searchParams.get('sort') || 'latest',
    q: searchParams.get('q') || undefined,
  }), [page, searchParams, selectedStatus]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ordersResponse, statsResponse] = await Promise.all([
        api.get('/admin/orders', { params }),
        api.get('/admin/orders/stats'),
      ]);
      setItems(ordersResponse.data.data.items);
      setTotal(ordersResponse.data.data.total);
      setStats(statsResponse.data.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => { load(); }, [load]);

  const updateFilters = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (!Object.prototype.hasOwnProperty.call(updates, 'page')) next.delete('page');
    setSearchParams(next);
  };

  const applySearch = (event) => {
    event.preventDefault();
    updateFilters({ q: query.trim() });
  };

  const exportCsv = async () => {
    try {
      const response = await api.get('/admin/orders/export', { params, responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'owl-dee-way-orders.csv';
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (exportError) {
      setError(exportError.message);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#927b4d]">Order operations</p>
          <h1 className="mt-1 font-heading text-2xl font-semibold text-[#211b27]">Orders</h1>
          <p className="mt-1 text-sm text-slate-500">Review orders, manage fulfillment, and monitor returns.</p>
        </div>
        <button type="button" onClick={exportCsv} className="btn-outline inline-flex items-center gap-2 text-sm">
          <Download size={15} /> Export CSV
        </button>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {STATUS_CARDS.map(([label, key, status]) => (
          <button
            key={key}
            type="button"
            onClick={() => updateFilters({ status, page: '' })}
            className={`rounded-2xl border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${selectedStatus === status ? 'border-[#33263b] ring-1 ring-[#33263b]' : 'border-slate-200'}`}
          >
            <span className="block text-xs font-medium text-slate-500">{label}</span>
            <span className="mt-2 block text-2xl font-semibold text-[#211b27]">{stats?.cards?.[key] ?? '—'}</span>
          </button>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <form onSubmit={applySearch} className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 xl:grid-cols-6">
          <label className="relative sm:col-span-2 xl:col-span-2">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="w-full pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search order, customer, phone" />
          </label>
          <button className="btn-primary py-2 text-sm">Search</button>
          <select value={selectedStatus} onChange={(event) => updateFilters({ status: event.target.value })} aria-label="Filter by order status">
            {STATUS_FILTERS.map(([label, value]) => <option value={value} key={value || 'all'}>{label}</option>)}
          </select>
          <select value={searchParams.get('paymentStatus') || ''} onChange={(event) => updateFilters({ paymentStatus: event.target.value })} aria-label="Filter by payment status">
            <option value="">All payments</option>
            <option value="pending">Payment pending</option>
            <option value="paid">Paid</option>
            <option value="refunded">Refunded</option>
            <option value="failed">Failed</option>
          </select>
          <select value={searchParams.get('sort') || 'latest'} onChange={(event) => updateFilters({ sort: event.target.value })} aria-label="Sort orders">
            <option value="latest">Latest first</option>
            <option value="oldest">Oldest first</option>
          </select>
          <label className="text-xs text-slate-500">From<input type="date" value={searchParams.get('from') || ''} onChange={(event) => updateFilters({ from: event.target.value })} /></label>
          <label className="text-xs text-slate-500">To<input type="date" value={searchParams.get('to') || ''} onChange={(event) => updateFilters({ to: event.target.value })} /></label>
        </form>

        {error && <p role="alert" className="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">Loading orders…</p>
        ) : !items.length ? (
          <p className="p-8 text-center text-sm text-slate-500">No orders match these filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>{['Order / Date', 'Customer', 'Product details', 'Total', 'Payment', 'Order status', 'Location', ''].map((head) => <th className="px-4 py-3 font-semibold" key={head}>{head}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((order) => {
                  const status = orderStatusOf(order);
                  const quantity = order.items.reduce((sum, item) => sum + item.quantity, 0);
                  const address = order.address || {};
                  return (
                    <tr key={order._id} className="align-top hover:bg-slate-50/70">
                      <td className="px-4 py-4"><Link className="font-semibold text-[#33263b] hover:underline" to={`/admin/orders/${order._id}`}>{order.orderNumber}</Link><p className="mt-1 text-xs text-slate-500">{formatWhen(order.createdAt)}</p></td>
                      <td className="px-4 py-4"><p className="font-medium">{order.customer?.name || 'Customer'}</p><p className="text-xs text-slate-500">{order.customer?.phone}</p></td>
                      <td className="max-w-[260px] px-4 py-4"><p className="truncate">{order.items.map((item) => item.name).join(', ')}</p><p className="mt-1 text-xs text-slate-500">{quantity} item{quantity === 1 ? '' : 's'}</p></td>
                      <td className="px-4 py-4 font-semibold">{inr(order.pricing?.total)}</td>
                      <td className="px-4 py-4"><p className="capitalize">{order.paymentMethod}</p><p className="text-xs capitalize text-slate-500">{order.paymentStatus}</p></td>
                      <td className="px-4 py-4"><StatusBadge status={status} /></td>
                      <td className="px-4 py-4 text-xs text-slate-600">{[address.area, address.city].filter(Boolean).join(', ') || address.line1 || '—'}</td>
                      <td className="px-4 py-4"><Link className="font-semibold text-[#33263b] hover:underline" to={`/admin/orders/${order._id}`}>View</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {!loading && total > 0 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm">
            <span className="text-slate-500">{total} order{total === 1 ? '' : 's'} · Page {page} of {Math.max(1, Math.ceil(total / 15))}</span>
            <div className="flex gap-2">
              <button type="button" className="btn-outline py-1.5 text-xs" disabled={page <= 1} onClick={() => updateFilters({ page: String(page - 1) })}>Previous</button>
              <button type="button" className="btn-outline py-1.5 text-xs" disabled={page >= Math.ceil(total / 15)} onClick={() => updateFilters({ page: String(page + 1) })}>Next</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

const AdminOrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [shipping, setShipping] = useState({});
  const status = orderStatusOf(order);

  const load = useCallback(async () => {
    try {
      const response = await api.get(`/admin/orders/${id}`);
      setOrder(response.data.data.order);
      setTimeline(response.data.data.timeline);
      setShipping(response.data.data.order.shippingDetails || {});
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const runAction = async (action, payload = {}) => {
    setSaving(true);
    setError('');
    try {
      await action(payload);
      await load();
    } catch (actionError) {
      setError(actionError.message);
    } finally {
      setSaving(false);
    }
  };

  const moveStatus = (nextStatus) => {
    if (!window.confirm(`Move this order to ${statusLabel[nextStatus]}?`)) return;
    runAction((payload) => api.patch(`/admin/orders/${id}/status`, payload), { status: nextStatus, remarks });
  };

  const nextStatuses = ORDER_TRANSITIONS[status] || [];
  const isReturnReview = status === 'RETURN_REQUESTED';
  const isRefund = ['RETURNED', 'REFUND_INITIATED'].includes(status);

  if (error && !order) return <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}<button className="ml-3 underline" onClick={() => navigate('/admin/orders')}>Back</button></div>;
  if (!order) return <p className="p-8 text-center text-sm text-slate-500">Loading order details…</p>;

  const changeShipping = (key, value) => setShipping((current) => ({ ...current, [key]: value }));
  const saveShipping = () => runAction(
    () => api.patch(`/admin/orders/${id}/shipping`, shipping),
  );
  const startShipment = async () => {
    await runAction(async () => {
      const shipmentDetails = Object.fromEntries(
        Object.entries(shipping).filter(([, value]) => value != null && String(value).trim())
      );
      if (Object.keys(shipmentDetails).length) {
        await api.patch(`/admin/orders/${id}/shipping`, shipmentDetails);
      }
      await api.patch(`/admin/orders/${id}/status`, { status: 'SHIPPED', remarks });
    });
  };
  const handleReturn = (action) => {
    if (!window.confirm(`${action === 'approve' ? 'Approve' : 'Reject'} this return request?`)) return;
    runAction((payload) => api.patch(`/admin/orders/${id}/return`, payload), { action, note: remarks });
  };
  const handleRefund = (nextStatus) => {
    if (!window.confirm(`Update refund to ${statusLabel[nextStatus]}?`)) return;
    runAction((payload) => api.patch(`/admin/orders/${id}/refund`, payload), { status: nextStatus, transactionId: order.transactionId, remarks });
  };

  return (
    <div className="space-y-5">
      <button type="button" onClick={() => navigate('/admin/orders')} className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#33263b]"><ArrowLeft size={16} /> All orders</button>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div><p className="text-xs uppercase tracking-wider text-slate-500">Order details</p><h1 className="mt-1 font-heading text-2xl font-semibold text-[#211b27]">{order.orderNumber}</h1><p className="mt-1 text-sm text-slate-500">Placed {formatWhen(order.createdAt)}</p></div>
        <div className="flex flex-col items-start gap-2 sm:items-end"><StatusBadge status={status} /><span className="text-xl font-semibold">{inr(order.pricing?.total)}</span></div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <section className="space-y-5">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Customer & delivery</h2>
            <p className="mt-3 font-medium">{order.customer?.name || order.address?.name}</p>
            <p className="text-sm text-slate-600">{order.customer?.phone || order.address?.phone}</p>
            <p className="mt-3 text-sm text-slate-600">{[order.address?.line1, order.address?.area, order.address?.city, order.address?.pincode, order.address?.landmark].filter(Boolean).join(', ')}</p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Items & payment</h2>
            <div className="mt-3 divide-y divide-slate-100">
              {order.items.map((item, index) => (
                <div key={`${item.product || item.name}-${index}`} className="flex gap-3 py-3">
                  {item.image && <img className="h-14 w-14 rounded-lg object-cover" src={item.image} alt="" />}
                  <div className="min-w-0 flex-1"><p className="font-medium">{item.name}</p><p className="text-xs text-slate-500">SKU {item.sku || '—'} · Qty {item.quantity} · {inr(item.price)} each</p>{item.customNote && <p className="mt-1 text-xs text-slate-500">Note: {item.customNote}</p>}</div>
                  <p className="font-semibold">{inr(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
            <dl className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(order.pricing?.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Shipping</dt><dd>{inr(order.pricing?.deliveryFee)}</dd></div>
              <div className="flex justify-between"><dt>Discount</dt><dd>-{inr(order.pricing?.discount)}</dd></div>
              <div className="flex justify-between font-semibold"><dt>Grand total</dt><dd>{inr(order.pricing?.total)}</dd></div>
              <div className="flex justify-between"><dt>Payment</dt><dd className="capitalize">{order.paymentMethod} · {order.paymentStatus}</dd></div>
              {order.transactionId && <div className="flex justify-between"><dt>Transaction ID</dt><dd>{order.transactionId}</dd></div>}
            </dl>
            {order.notes && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm">Customer note: {order.notes}</p>}
          </article>
        </section>

        <section className="space-y-5">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Fulfillment actions</h2>
            <textarea className="mt-3 w-full" rows="2" value={remarks} onChange={(event) => setRemarks(event.target.value)} placeholder="Optional order note / update remarks" />
            <div className="mt-3 flex flex-wrap gap-2">
              {['NEW_ORDER', 'PENDING'].includes(status) && <button className="btn-primary" disabled={saving} onClick={() => runAction(() => api.post(`/admin/orders/${id}/accept`, { remarks }))}>Accept order</button>}
              {['NEW_ORDER', 'PENDING'].includes(status) && <button className="btn-outline text-red-700" disabled={saving} onClick={() => moveStatus('REJECTED')}>Reject</button>}
              {nextStatuses.filter((next) => !['REJECTED', 'CANCELLED', 'SHIPPED', 'RETURN_APPROVED', 'REFUND_INITIATED', 'REFUNDED'].includes(next)).map((next) => <button key={next} className="btn-primary" disabled={saving} onClick={() => moveStatus(next)}>{statusLabel[next]}</button>)}
              {['NEW_ORDER', 'PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED', 'DELIVERY_FAILED'].includes(status) && <button className="btn-outline text-red-700" disabled={saving} onClick={() => moveStatus('CANCELLED')}>Cancel order</button>}
            </div>
            {isReturnReview && <div className="mt-3 flex gap-2"><button className="btn-primary" disabled={saving} onClick={() => handleReturn('approve')}>Approve return</button><button className="btn-outline" disabled={saving} onClick={() => handleReturn('reject')}>Reject return</button></div>}
            {isRefund && <div className="mt-3 flex flex-wrap gap-2">{status === 'RETURNED' && <button className="btn-primary" disabled={saving} onClick={() => handleRefund('REFUND_INITIATED')}>Initiate refund</button>}{status === 'REFUND_INITIATED' && <button className="btn-primary" disabled={saving} onClick={() => handleRefund('REFUNDED')}>Mark refunded</button>}</div>}
            {status === 'PACKED' && (
              <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3">
                <p className="text-sm font-semibold">Shipping details <span className="font-normal text-slate-500">(optional)</span></p>
                <p className="text-xs text-slate-500">You can ship now and add tracking information later.</p>
                <input value={shipping.courierName || ''} onChange={(event) => changeShipping('courierName', event.target.value)} placeholder="Courier partner" />
                <input value={shipping.trackingNumber || ''} onChange={(event) => changeShipping('trackingNumber', event.target.value)} placeholder="Tracking / AWB number" />
                <input value={shipping.trackingUrl || ''} onChange={(event) => changeShipping('trackingUrl', event.target.value)} placeholder="Tracking URL" />
                <input type="date" value={shipping.expectedDeliveryAt ? new Date(shipping.expectedDeliveryAt).toISOString().slice(0, 10) : ''} onChange={(event) => changeShipping('expectedDeliveryAt', event.target.value)} aria-label="Expected delivery date" />
                <textarea rows="2" value={shipping.notes || ''} onChange={(event) => changeShipping('notes', event.target.value)} placeholder="Shipment notes" />
                <button className="btn-primary" disabled={saving} onClick={startShipment}>{saving ? 'Shipping…' : 'Ship order'}</button>
              </div>
            )}
            {status !== 'PACKED' && ['SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'DELIVERY_FAILED'].includes(status) && (
              <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3">
                <p className="text-sm font-semibold">Shipment tracking</p>
                <input value={shipping.courierName || ''} onChange={(event) => changeShipping('courierName', event.target.value)} placeholder="Courier partner" />
                <input value={shipping.trackingNumber || ''} onChange={(event) => changeShipping('trackingNumber', event.target.value)} placeholder="Tracking / AWB number" />
                <input value={shipping.trackingUrl || ''} onChange={(event) => changeShipping('trackingUrl', event.target.value)} placeholder="Tracking URL" />
                <label className="block text-xs text-slate-500">Shipping date<input type="date" value={shipping.shippedAt ? new Date(shipping.shippedAt).toISOString().slice(0, 10) : ''} onChange={(event) => changeShipping('shippedAt', event.target.value)} /></label>
                <label className="block text-xs text-slate-500">Expected delivery<input type="date" value={shipping.expectedDeliveryAt ? new Date(shipping.expectedDeliveryAt).toISOString().slice(0, 10) : ''} onChange={(event) => changeShipping('expectedDeliveryAt', event.target.value)} /></label>
                <textarea rows="2" value={shipping.notes || ''} onChange={(event) => changeShipping('notes', event.target.value)} placeholder="Shipment notes" />
                {order.shippingDetails?.trackingUrl && <a className="text-xs text-blue-700 underline" href={order.shippingDetails.trackingUrl} target="_blank" rel="noreferrer">Open tracking link</a>}
                <button className="btn-outline text-xs" disabled={saving} onClick={saveShipping}>Save shipping changes</button>
              </div>
            )}
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Order activity</h2>
            {!timeline.length ? <p className="mt-3 text-sm text-slate-500">No activity recorded yet.</p> : (
              <ol className="mt-4 space-y-4">
                {timeline.map((activity) => (
                  <li key={activity._id} className="relative border-l border-slate-200 pl-4">
                    <span className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full bg-[#b8903c]" />
                    <p className="text-sm font-medium">{statusLabel[activity.newStatus] || activity.newStatus}</p>
                    <p className="text-xs text-slate-500">{formatWhen(activity.createdAt)} · {activity.updatedBy?.name || activity.actorRole || 'System'}</p>
                    {activity.remarks && <p className="mt-1 text-xs text-slate-600">{activity.remarks}</p>}
                  </li>
                ))}
              </ol>
            )}
          </article>
        </section>
      </div>
    </div>
  );
};

export { AdminOrderDetail, OrderManagement };
