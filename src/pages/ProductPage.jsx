import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart } from 'lucide-react';
import api from '../services/api';
import Rating from '../components/Rating';
import ReviewRatingSummary from '../components/ReviewRatingSummary';
import OrderReviewForm from '../components/OrderReviewForm';
import { inr, orderStatusOf } from '../utils/format';
import { addToCart } from '../store/cartSlice';
import { updateUser } from '../store/authSlice';
import { pushToast } from '../store/uiSlice';
import { useWhatsAppChat } from '../contexts/WhatsAppChatContext';

const ProductPage = () => {
  const { id } = useParams();
  const location = useSelector((state) => state.location);
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { setCurrentProduct } = useWhatsAppChat();
  const [data, setData] = useState(null);
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [reviewAccess, setReviewAccess] = useState('checking');
  const [reviewAccessError, setReviewAccessError] = useState('');
  const [reviewContext, setReviewContext] = useState(null);

  useEffect(() => {
    api
      .get(`/products/${id}`, { params: { lat: location.lat, lng: location.lng } })
      .then((res) => setData(res.data.data));
  }, [id, location.lat, location.lng]);

  useEffect(() => {
    const product = data?.product;
    if (!product || String(product._id) !== String(id)) {
      setCurrentProduct(null);
      return undefined;
    }

    setCurrentProduct({
      name: product.name,
      url: window.location.href,
    });
    return () => setCurrentProduct(null);
  }, [data?.product, id, setCurrentProduct]);

  useEffect(() => {
    let activeRequest = true;
    setReviewContext(null);
    setReviewAccessError('');

    if (user?.role !== 'customer') {
      setReviewAccess(user ? 'not-customer' : 'guest');
      return () => {
        activeRequest = false;
      };
    }

    setReviewAccess('checking');
    const loadReviewAccess = async () => {
      try {
        const response = await api.get('/orders/mine');
        const order = response.data.data.items.find((customerOrder) => (
          orderStatusOf(customerOrder) === 'DELIVERED'
          && customerOrder.items.some((item) => String(item.product?._id || item.product) === String(id))
        ));

        if (!order) {
          if (activeRequest) setReviewAccess('not-eligible');
          return;
        }

        const item = order.items.find((orderItem) => (
          String(orderItem.product?._id || orderItem.product) === String(id)
        ));
        const reviewResponse = await api.get(`/reviews/order/${order._id}`);
        const existingReview = reviewResponse.data.data.items.find(
          (review) => String(review.product) === String(id)
        );
        if (activeRequest) {
          setReviewContext({ orderId: order._id, item, review: existingReview });
          setReviewAccess('eligible');
        }
      } catch (error) {
        if (activeRequest) {
          setReviewAccessError(error.message);
          setReviewAccess('error');
        }
      }
    };

    loadReviewAccess();
    return () => {
      activeRequest = false;
    };
  }, [id, user?.id, user?.role]);

  if (!data) return <div className="container-pad py-16 text-sm">Loading product…</div>;
  const { product, reviews } = data;
  const shop = product.shop;
  const attributeLabels = {
    foodType: 'Food type',
    weightQuantity: 'Weight / quantity',
    flavour: 'Flavour',
    brand: 'Brand',
    modelNumber: 'Model number',
    color: 'Color',
    warranty: 'Warranty',
    ramStorage: 'RAM / storage',
    keySpecifications: 'Key specifications',
    material: 'Material',
    dimensions: 'Dimensions (L × W × H)',
    weight: 'Weight',
    finish: 'Finish',
    roomType: 'Room type',
  };
  const productAttributes = product.attributes && typeof product.attributes === 'object'
    ? Object.entries(product.attributes).filter(([key, value]) => (
      !['ingredients', 'preparationTime', 'shelfLife'].includes(key)
      && value != null
      && String(value).trim()
    ))
    : [];

  const cartPayload = {
    productId: product._id,
    shopId: shop._id,
    name: product.name,
    price: product.price,
    image: product.images?.[0],
    quantity: qty,
  };

  return (
    <div className="container-pad py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <div className="flex h-80 items-center justify-center overflow-hidden rounded-3xl bg-white p-3 sm:h-[420px]">
            <img src={product.images[active]} alt={product.name} className="h-full w-full object-contain" />
          </div>
          <div className="mt-3 flex gap-2">
            {product.images.map((image, index) => (
              <button key={image} type="button" onClick={() => setActive(index)} className="h-16 w-16 overflow-hidden rounded-xl bg-white p-1">
                <img src={image} alt={`${product.name} view ${index + 1}`} className="h-full w-full object-contain" />
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gold">{product.subcategory}</p>
          <h1 className="mt-2 text-3xl">{product.name}</h1>
          <div className="mt-2 flex items-center gap-3 text-sm">
            <Rating value={product.rating} />
            <span>{product.reviewCount} reviews</span>
          </div>
          <div className="mt-4 flex items-end gap-3">
            <p className="font-body text-3xl font-semibold text-brown">{inr(product.price)}</p>
            {product.mrp > product.price && <p className="text-ink/40 line-through">{inr(product.mrp)}</p>}
          </div>
          <p className="mt-4 text-ink/80">{product.description}</p>
          {productAttributes.length > 0 && (
            <dl className="mt-4 grid gap-2 rounded-xl bg-cream p-4 text-sm sm:grid-cols-2">
              {productAttributes.map(([key, value]) => (
                <div key={key} className="flex flex-col gap-0.5">
                  <dt className="text-xs text-ink/55">{attributeLabels[key] || key}</dt>
                  <dd className="font-medium text-ink">{String(value)}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className={`mt-2 text-sm font-semibold ${product.stock > 0 ? 'text-leaf' : 'text-red-600'}`}>
            {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
          </p>
          <div className="mt-5 flex items-center gap-3">
            <input
              type="number"
              min="1"
              max={product.stock}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="w-20"
            />
            <button
              className="btn-primary"
              disabled={product.stock < 1}
              onClick={() => {
                dispatch(addToCart(cartPayload));
                dispatch(pushToast({ type: 'success', message: 'Added to cart' }));
              }}
            >
              Add to cart
            </button>
            <button
              className="btn-secondary"
              onClick={() => {
                dispatch(addToCart(cartPayload));
                navigate('/checkout');
              }}
            >
              Book now
            </button>
            <button
              className="btn-outline px-3"
              disabled={wishlistLoading}
              aria-label={user?.wishlist?.some((item) => String(item?._id || item) === String(product._id)) ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-pressed={Boolean(user?.wishlist?.some((item) => String(item?._id || item) === String(product._id)))}
              onClick={async () => {
                if (!user) {
                  navigate(`/login?next=${encodeURIComponent(`/product/${product._id}`)}`);
                  return;
                }
                setWishlistLoading(true);
                try {
                  const response = await api.post('/wishlist', { productId: product._id });
                  const { saved, wishlist } = response.data.data;
                  dispatch(updateUser({ wishlist }));
                  dispatch(pushToast({
                    type: 'success',
                    message: saved ? 'Added to wishlist' : 'Removed from wishlist',
                  }));
                } catch (error) {
                  dispatch(pushToast({ message: error.message }));
                } finally {
                  setWishlistLoading(false);
                }
              }}
            >
              <Heart
                size={16}
                fill={user?.wishlist?.some((item) => String(item?._id || item) === String(product._id)) ? 'currentColor' : 'none'}
              />
            </button>
          </div>
          <section id="write-product-review" className="mt-6 scroll-mt-24">
            {reviewAccess === 'eligible' && reviewContext ? (
              <OrderReviewForm
                orderId={reviewContext.orderId}
                item={reviewContext.item}
                review={reviewContext.review}
                onSaved={(savedReview) => {
                  setReviewContext((current) => ({ ...current, review: savedReview }));
                }}
              />
            ) : (
              <div className="rounded-2xl border border-beige bg-white p-4">
                <h2 className="text-base font-bold">Write a product review</h2>
                {reviewAccess === 'checking' && (
                  <p className="mt-2 text-sm text-ink/65">Checking your delivered orders…</p>
                )}
                {reviewAccess === 'not-eligible' && (
                  <p className="mt-2 text-sm text-ink/65">
                    You can review this product after you purchase it and the order is delivered.
                  </p>
                )}
                {reviewAccess === 'guest' && (
                  <>
                    <p className="mt-2 text-sm text-ink/65">Sign in and purchase this product to review it after delivery.</p>
                    <button
                      type="button"
                      className="btn-primary mt-3"
                      onClick={() => navigate(`/login?next=${encodeURIComponent(`/product/${product._id}#write-product-review`)}`)}
                    >
                      Sign in to review
                    </button>
                  </>
                )}
                {reviewAccess === 'not-customer' && (
                  <p className="mt-2 text-sm text-ink/65">Customer reviews are available to verified purchasers after delivery.</p>
                )}
                {reviewAccess === 'error' && (
                  <p className="mt-2 text-sm text-red-700" role="alert">{reviewAccessError}</p>
                )}
              </div>
            )}
          </section>
          {reviewAccess === 'eligible' && reviewAccessError && (
            <p className="mt-2 text-sm text-red-700" role="alert">{reviewAccessError}</p>
          )}
        </div>
      </div>

      <section className="mt-12">
        <h2 className="text-2xl">Reviews</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <article key={review._id} className="card p-5">
              <div className="flex justify-between">
                <p className="font-semibold">{review.customer?.name}</p>
                <Rating value={review.rating} />
              </div>
              <p className="mt-2 text-sm">{review.comment}</p>
              <ReviewRatingSummary review={review} />
              {review.verifiedPurchase && <p className="mt-2 text-xs font-semibold text-leaf">Verified purchase</p>}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default ProductPage;
