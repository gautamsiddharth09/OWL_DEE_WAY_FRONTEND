import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Minus, Plus } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import Rating from './Rating';
import { inr } from '../utils/format';
import { addToCart, setQuantity } from '../store/cartSlice';
import { updateUser } from '../store/authSlice';
import { pushToast } from '../store/uiSlice';
import api from '../services/api';

const ProductCard = ({ product, onWishlistChange }) => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const cartQuantity = useSelector((state) => (
    state.cart.items.find((item) => String(item.productId) === String(product._id))?.quantity || 0
  ));
  const location = useLocation();
  const navigate = useNavigate();
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const shop = product.shop || {};
  const isWishlisted = user?.wishlist?.some((id) => String(id?._id || id) === String(product._id)) || false;
  const discount = product.discountPercent || (product.mrp && product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0);

  const cartItem = {
    productId: product._id,
    shopId: shop._id || product.shop,
    name: product.name,
    price: product.price,
    image: product.images?.[0],
    quantity: 1,
  };
  const isOutOfStock = Number.isFinite(Number(product.stock)) && Number(product.stock) <= 0;

  const add = () => {
    dispatch(
      addToCart(cartItem)
    );
    dispatch(pushToast({ type: 'success', message: `${product.name} added to cart` }));
  };

  const increaseQuantity = () => dispatch(addToCart(cartItem));

  const wish = async () => {
    if (!user) {
      const next = `${location.pathname}${location.search}${location.hash}`;
      navigate(`/login?next=${encodeURIComponent(next)}`);
      return;
    }
    setWishlistLoading(true);
    try {
      const response = await api.post('/wishlist', { productId: product._id });
      const { saved, wishlist } = response.data.data;
      dispatch(updateUser({ wishlist }));
      onWishlistChange?.(product._id, saved);
      dispatch(pushToast({
        type: 'success',
        message: saved ? 'Added to wishlist' : 'Removed from wishlist',
      }));
    } catch (error) {
      dispatch(pushToast({ message: error.message }));
    } finally {
      setWishlistLoading(false);
    }
  };

  return (
    <article className="card group flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#faf8f3] p-3">
        <Link to={`/product/${product._id}`} aria-label={`View ${product.name}`} className="block h-full">
          <img
            src={product.images?.[0]}
            alt={product.name}
            className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold tracking-wide text-white shadow-sm">
            {discount}% OFF
          </span>
        )}
        <button
          type="button"
          onClick={wish}
          disabled={wishlistLoading}
          className={`absolute right-3 top-3 rounded-full bg-white/90 p-2 shadow-soft disabled:opacity-60 ${isWishlisted ? 'text-red-600' : 'text-brown'}`}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={isWishlisted}
        >
          <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <div className="flex min-h-10 items-start justify-between gap-2">
          <h3 className="line-clamp-2 min-w-0 text-sm font-semibold leading-5 text-ink">
            <Link to={`/product/${product._id}`} className="transition-colors hover:text-brown">{product.name}</Link>
          </h3>
          {Number(product.reviewCount) > 0 ? (
            <Rating value={product.rating} />
          ) : (
            <span className="shrink-0 rounded-full bg-[#f7edda] px-2 py-1 text-[10px] font-semibold text-brown">New</span>
          )}
        </div>
        <div className="mt-auto flex min-h-12 items-end justify-between gap-2">
          <div>
            <p className="font-body text-base font-bold text-brown">{inr(product.price)}</p>
            {product.mrp > product.price && (
              <p className="font-body text-xs text-brown/40 line-through">{inr(product.mrp)}</p>
            )}
          </div>
          {cartQuantity > 0 ? (
            <div className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-brown p-1 text-white">
              <button
                type="button"
                onClick={() => dispatch(setQuantity({ productId: product._id, quantity: cartQuantity - 1 }))}
                aria-label={`Remove one ${product.name} from cart`}
                className="grid h-7 w-7 place-items-center rounded-lg transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <Minus size={14} aria-hidden="true" />
              </button>
              <span className="min-w-5 text-center text-xs font-semibold" aria-live="polite">{cartQuantity}</span>
              <button
                type="button"
                onClick={increaseQuantity}
                disabled={isOutOfStock}
                aria-label={`Add one ${product.name} to cart`}
                className="grid h-7 w-7 place-items-center rounded-lg transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button type="button" onClick={add} disabled={isOutOfStock} className="btn-primary shrink-0 px-3 py-2 text-xs">
              Add
              <Plus size={14} aria-hidden="true" />
            </button>
          )}
        </div>
        <p className={`min-h-4 text-[11px] font-medium ${product.stock > 0 ? 'text-leaf' : 'text-red-600'}`}>
          {product.stock > 0 ? 'In stock · Local delivery' : 'Currently unavailable'}
        </p>
      </div>
    </article>
  );
};

export default ProductCard;
