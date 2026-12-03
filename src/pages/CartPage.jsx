import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { removeFromCart, setQuantity } from '../store/cartSlice';
import { inr, shippingFeeForSubtotal } from '../utils/format';
import EmptyState from '../components/EmptyState';

const CartPage = () => {
  const items = useSelector((state) => state.cart.items);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = shippingFeeForSubtotal(subtotal);

  if (!items.length) {
    return (
      <div className="container-pad py-16">
        <EmptyState title="Your bag is empty" text="Discover cakes, gadgets and furniture nearby." action={<Link className="btn-primary" to="/">Start shopping</Link>} />
      </div>
    );
  }

  return (
    <div className="container-pad grid gap-8 py-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        {items.map((item) => (
          <article key={item.productId} className="card flex gap-4 p-4">
            <img src={item.image} alt={item.name} className="h-24 w-24 shrink-0 rounded-xl bg-white p-1 object-contain" />
            <div className="flex-1">
              <h3 className="font-heading text-base text-brown">{item.name}</h3>
              <p className="mt-1 font-semibold">{inr(item.price)}</p>
              <div className="mt-2 flex items-center gap-3">
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  className="w-20"
                  onChange={(e) => dispatch(setQuantity({ productId: item.productId, quantity: Number(e.target.value) }))}
                />
                <button className="text-sm text-red-700" onClick={() => dispatch(removeFromCart(item.productId))}>
                  Remove
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <aside className="card h-fit p-5">
        <h2 className="text-lg">Summary</h2>
        <p className="mt-3 flex justify-between text-sm"><span>Subtotal</span><span>{inr(subtotal)}</span></p>
        <p className="mt-2 flex justify-between text-sm"><span>Shipping</span><span>{shippingFee ? inr(shippingFee) : 'Free'}</span></p>
        <p className="mt-2 flex justify-between text-sm font-semibold"><span>Total</span><span>{inr(subtotal + shippingFee)}</span></p>
        <p className="mt-1 text-xs text-ink/60">Free shipping on cart orders of ₹499 or more.</p>
        <button className="btn-primary mt-5 w-full" onClick={() => navigate('/checkout')}>
          Checkout
        </button>
      </aside>
    </div>
  );
};

export default CartPage;
