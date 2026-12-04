import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import Rating from './Rating';
import { inr } from '../utils/format';
import { addToCart } from '../store/cartSlice';
import { updateUser } from '../store/authSlice';
import { pushToast } from '../store/uiSlice';
import api from '../services/api';

const ProductCard = ({ product, onWishlistChange }) => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const location = useLocation();
  const navigate = useNavigate();
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const shop = product.shop || {};
  const isWishlisted = user?.wishlist?.some((id) => String(id?._id || id) === String(product._id)) || false;
  const discount = product.discountPercent || (product.mrp && product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0);

  const add = (event) => {
    event.preventDefault();
    dispatch(
      addToCart({
        productId: product._id,
        shopId: shop._id || product.shop,
        name: product.name,
        price: product.price,
        image: product.images?.[0],
        quantity: 1,
      })
    );
    dispatch(pushToast({ type: 'success', message: `${product.name} added to cart` }));
  };

  const wish = async (event) => {
    event.preventDefault();
    event.stopPropagation();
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
    <Link to={`/product/${product._id}`} className="card group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-white p-2">
        <img
          src={product.images?.[0]}
          alt={product.name}
          className="h-full w-full object-contain"
        />
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-gold px-2 py-1 text-[11px] font-bold text-ink">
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
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-sm font-semibold text-ink">{product.name}</h3>
          <Rating value={product.rating} />
        </div>
        <div className="mt-auto flex items-end justify-between">
          <div>
            <p className="font-heading text-base font-bold text-brown">{inr(product.price)}</p>
            {product.mrp > product.price && (
              <p className="text-xs text-brown/40 line-through">{inr(product.mrp)}</p>
            )}
          </div>
          <button type="button" onClick={add} className="btn-primary px-3 py-2 text-xs">
            <ShoppingBag size={14} />
            Add
          </button>
        </div>
        <p className={`text-[11px] font-medium ${product.stock > 0 ? 'text-leaf' : 'text-red-600'}`}>
          {product.stock > 0 ? 'In stock · Local delivery' : 'Currently unavailable'}
        </p>
      </div>
    </Link>
  );
};

export default ProductCard;
