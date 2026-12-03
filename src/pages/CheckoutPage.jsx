import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { clearCart } from '../store/cartSlice';
import { inr, shippingFeeForSubtotal } from '../utils/format';
import { pushToast } from '../store/uiSlice';
import LocationPicker from '../components/LocationPicker';

const CheckoutPage = () => {
  const items = useSelector((state) => state.cart.items);
  const user = useSelector((state) => state.auth.user);
  const location = useSelector((state) => state.location);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [checkoutAttemptId] = useState(() => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const [loading, setLoading] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState('');
  const defaultAddress = user?.addresses?.[0];
  const [form, setForm] = useState({
    name: defaultAddress?.name || user?.name || '',
    phone: defaultAddress?.phone || user?.phone || '',
    line1: defaultAddress?.line1 || '',
    area: defaultAddress?.area || location.area,
    city: location.city || 'Patna',
    pincode: defaultAddress?.pincode || location.pincode || '',
    deliveryType: 'seller',
  });

  useEffect(() => {
    setForm((current) => ({
      ...current,
      area: location.area || current.area,
      city: location.city || current.city,
      pincode: location.pincode || current.pincode,
    }));
  }, [location.area, location.city, location.pincode]);

  const grouped = useMemo(() => {
    const map = {};
    items.forEach((item) => {
      if (!map[item.shopId]) map[item.shopId] = [];
      map[item.shopId].push(item);
    });
    return map;
  }, [items]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = shippingFeeForSubtotal(subtotal);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const place = async () => {
    if (!user) {
      navigate('/login?next=/checkout');
      return;
    }
    setLoading(true);
    try {
      const orders = Object.entries(grouped).map(([shopId, shopItems]) => ({
        shopId,
        items: shopItems.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      }));
      const res = await api.post('/orders/checkout', {
        checkoutAttemptId,
        orders,
        address: {
          name: form.name,
          phone: form.phone,
          line1: form.line1,
          area: form.area,
          city: form.city,
          pincode: form.pincode,
          lat: location.lat,
          lng: location.lng,
        },
        deliveryType: form.deliveryType,
        paymentMethod: 'cod',
        couponCode: coupon,
      });
      const created = res.data.data.orders;
      dispatch(clearCart());
      navigate(`/orders/${created[0]._id}`, { state: { success: true } });
    } catch (error) {
      dispatch(pushToast({ message: error.message }));
    } finally {
      setLoading(false);
    }
  };

  const applyCoupon = async () => {
    try {
      const res = await api.get('/coupons/validate', { params: { code: coupon } });
      const offer = res.data.data.coupon;
      const nextDiscount = offer.discountType === 'percent'
        ? Math.min(subtotal * offer.discountValue / 100, subtotal)
        : Math.min(offer.discountValue, subtotal);
      setDiscount(nextDiscount);
      setCouponMessage(`${offer.code} applied`);
    } catch (error) {
      setDiscount(0);
      setCouponMessage(error.message);
    }
  };

  return (
    <div className="container-pad grid gap-8 py-8 lg:grid-cols-[1fr_320px]">
      <form className="card space-y-3 p-6" onSubmit={(e) => { e.preventDefault(); place(); }}>
        <h1 className="text-2xl">Checkout</h1>
        <div className="rounded-xl bg-cream p-3">
          <LocationPicker />
        </div>
        <h2 className="pt-2 text-lg font-semibold">Delivery address and contact</h2>
        {['name', 'phone', 'line1', 'area', 'pincode'].map((field) => (
          <input
            key={field}
            required
            placeholder={{
              name: 'Full name',
              phone: 'Mobile number',
              line1: 'House / street address',
              area: 'Area / locality',
              pincode: 'PIN code',
            }[field]}
            type={field === 'phone' ? 'tel' : 'text'}
            pattern={field === 'phone' ? '(?:\\+91)?[6-9][0-9]{9}' : undefined}
            title={field === 'phone' ? 'Enter a valid 10-digit Indian mobile number' : undefined}
            maxLength={field === 'phone' ? 13 : undefined}
            value={form[field]}
            onChange={(e) => setForm({ ...form, [field]: e.target.value })}
          />
        ))}
        <div className="rounded-xl border border-leaf/20 bg-leaf/5 p-4">
          <p className="font-semibold">Cash on Delivery</p>
          <p className="mt-1 text-sm text-ink/70">Pay the delivery amount in cash when your order arrives.</p>
        </div>
        <button className="btn-primary w-full" disabled={loading || !items.length}>
          {loading ? 'Placing order…' : 'Confirm order'}
        </button>
      </form>
      <aside className="card h-fit p-5">
        <h2 className="text-lg">Order summary</h2>
        <div className="mt-3 space-y-2">
          {items.map((item) => (
            <div key={item.productId} className="flex justify-between gap-3 text-xs">
              <span className="min-w-0 text-ink/70">
                <span className="block truncate">{item.name}</span>
                <span>{item.quantity} × {inr(item.price)}</span>
              </span>
              <span className="shrink-0">{inr(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 flex justify-between text-sm"><span>Items ({itemCount})</span><span>{inr(subtotal)}</span></p>
        <div className="mt-3 flex gap-2">
          <input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="Coupon code" />
          <button type="button" className="btn-outline whitespace-nowrap" onClick={applyCoupon}>Apply</button>
        </div>
        {couponMessage && <p className="mt-2 text-xs text-leaf">{couponMessage}</p>}
        {discount > 0 && <p className="mt-2 flex justify-between text-sm"><span>Discount</span><span>-{inr(discount)}</span></p>}
        <p className="mt-2 flex justify-between text-sm"><span>Delivery (once per cart)</span><span>{shippingFee ? inr(shippingFee) : 'Free'}</span></p>
        <p className="mt-2 flex justify-between text-sm font-semibold"><span>Total</span><span>{inr(subtotal + shippingFee - discount)}</span></p>
        <p className="mt-1 text-xs text-ink/60">Free shipping on cart orders of ₹499 or more. Your order is tracked from confirmation to delivery.</p>
      </aside>
    </div>
  );
};

export default CheckoutPage;
