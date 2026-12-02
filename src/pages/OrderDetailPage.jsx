import { useEffect, useRef, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import { formatWhen, inr, orderStatusOf, statusLabel } from '../utils/format';
import OrderReviewForm from '../components/OrderReviewForm';

const STEPS = ['NEW_ORDER', 'PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];
const CUSTOMER_CANCEL = ['NEW_ORDER', 'PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED'];

const OrderDetailPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const reviewFormRef = useRef(null);
  const [order, setOrder] = useState(null);
  const [orderReviews, setOrderReviews] = useState({});
  const [timeline, setTimeline] = useState([]);
  const [error, setError] = useState('');
  const [reviewLoadError, setReviewLoadError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const load = async (includeReviews = false) => {
    try {
      const [orderResponse, timelineResponse] = await Promise.all([
        api.get(`/orders/${id}`),
        api.get(`/orders/${id}/timeline`),
      ]);
      const nextOrder = orderResponse.data.data.order;
      let nextReviews = {};
      if (includeReviews && user?.role === 'customer' && orderStatusOf(nextOrder) === 'DELIVERED') {
        try {
          const reviewResponse = await api.get(`/reviews/order/${id}`);
          nextReviews = Object.fromEntries(
            reviewResponse.data.data.items.map((review) => [String(review.product), review])
          );
          setReviewLoadError('');
        } catch (reviewError) {
          setReviewLoadError(reviewError.message);
        }
      }
      setOrder(nextOrder);
      setTimeline(timelineResponse.data.data.items);
      if (includeReviews) setOrderReviews(nextReviews);
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  useEffect(() => {
    load(true);
    const intervalId = window.setInterval(load, 15000);
    return () => window.clearInterval(intervalId);
  }, [id]);

  useEffect(() => {
    if (location.hash === '#review' && order?._id) {
      reviewFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [location.hash, order?._id]);

  if (!order) return <div className="container-pad py-16">{error || 'Loading…'}</div>;
  const orderStatus = orderStatusOf(order);
  const progressStatus = orderStatus === 'DELIVERY_FAILED' ? 'OUT_FOR_DELIVERY' : orderStatus;
  const current = STEPS.indexOf(progressStatus);
  const lastActivity = timeline[timeline.length - 1];

  return (
    <div className="container-pad max-w-3xl py-8">
      <p className="text-xs uppercase tracking-widest text-gold">Order confirmation</p>
      <h1 className="text-3xl">{order.orderNumber}</h1>
      <p className="mt-1 text-sm">
        {statusLabel[orderStatus]} · {inr(order.pricing.total)} · {order.paymentMethod === 'cod' ? 'Cash on delivery' : order.paymentMethod}
      </p>
      {lastActivity && (
        <p className="mt-1 text-xs text-ink/55">Tracking updated {formatWhen(lastActivity.createdAt)}</p>
      )}
      {order.paymentMethod === 'cod' && (
        <p className="mt-1 text-xs text-ink/60">
          {order.paymentStatus === 'paid' ? 'Cash collected on delivery.' : 'Payment is due in cash when your order arrives.'}
        </p>
      )}
      {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {STEPS.map((step, index) => (
          <div key={step} className={`rounded-btn p-2 text-center text-[10px] ${current >= 0 && index <= current ? 'bg-leaf text-white' : 'bg-beige text-ink/50'}`}>
            {statusLabel[step]}
          </div>
        ))}
      </div>
      {orderStatus === 'DELIVERY_FAILED' && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          A delivery attempt could not be completed. We’ll update your tracking when another attempt is arranged.
        </p>
      )}
      {order.shippingDetails?.trackingNumber && (
        <div className="card mt-4 p-4 text-sm">
          <h2 className="font-semibold">Shipment tracking</h2>
          <p className="mt-2">{order.shippingDetails.courierName || 'Courier'} · {order.shippingDetails.trackingNumber}</p>
          {order.shippingDetails.expectedDeliveryAt && <p className="mt-1 text-ink/60">Expected delivery: {formatWhen(order.shippingDetails.expectedDeliveryAt)}</p>}
          {order.shippingDetails.trackingUrl && <a className="mt-2 inline-block text-leaf underline" href={order.shippingDetails.trackingUrl} target="_blank" rel="noreferrer">Track shipment</a>}
        </div>
      )}

      <div className="card mt-4 p-4">
        <h2 className="font-semibold">Order activity</h2>
        {timeline.length ? (
          <ol className="mt-3 space-y-3">
            {timeline.map((activity) => (
              <li key={activity._id} className="border-l-2 border-leaf/30 pl-3">
                <p className="text-sm font-medium">{statusLabel[activity.newStatus] || activity.newStatus}</p>
                <p className="text-xs text-ink/60">{formatWhen(activity.createdAt)}{activity.remarks ? ` · ${activity.remarks}` : ''}</p>
              </li>
            ))}
          </ol>
        ) : <p className="mt-2 text-sm text-ink/60">Activity will appear here as your order progresses.</p>}
      </div>

      <div className="card mt-6 p-4">
        {order.items.map((item) => (
          <div key={item.name} className="flex justify-between py-2 text-sm">
            <span>{item.name} × {item.quantity}</span>
            <span>{inr(item.price * item.quantity)}</span>
          </div>
        ))}
      </div>
      <div className="card mt-4 p-4 text-sm">
        <h2 className="font-semibold">Delivery details</h2>
        <p className="mt-2">{order.address?.name} · {order.address?.phone}</p>
        <p className="mt-1 text-ink/70">
          {[order.address?.line1, order.address?.area, order.address?.city, order.address?.pincode]
            .filter(Boolean)
            .join(', ')}
        </p>
      </div>

      {orderStatus === 'DELIVERED' && user?.role === 'customer' && (
        <section
          id="review"
          ref={reviewFormRef}
          className="mt-6 space-y-4"
        >
          <div>
            <h2 className="text-xl">Rate your delivered items</h2>
            <p className="mt-1 text-sm text-ink/60">Share a star rating, a review, and optional photos for each product.</p>
          </div>
          {reviewLoadError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{reviewLoadError}</p>}
          {order.items.map((item, index) => {
            const productId = String(item.product?._id || item.product);
            return (
              <OrderReviewForm
                key={`${productId}-${index}`}
                orderId={order._id}
                item={item}
                review={orderReviews[productId]}
                onSaved={(savedReview) => {
                  setOrderReviews((currentReviews) => ({
                    ...currentReviews,
                    [String(savedReview.product)]: savedReview,
                  }));
                }}
              />
            );
          })}
        </section>
      )}
      {user?.role === 'customer'
        && orderStatus !== 'DELIVERED'
        && !['CANCELLED', 'REJECTED', 'RETURNED', 'REFUNDED'].includes(orderStatus) && (
          <p className="mt-6 rounded-xl border border-beige bg-white p-4 text-sm text-ink/70">
            Review option will be available here after this order is delivered.
          </p>
        )}

      {user?.role === 'customer' && CUSTOMER_CANCEL.includes(orderStatus) && (
        <button
          className="btn-outline mt-4"
          disabled={actionLoading}
          onClick={async () => {
            if (!window.confirm('Cancel this order?')) return;
            setActionLoading(true);
            try {
              await api.patch(`/orders/${order._id}/status`, { status: 'cancelled', cancelReason: 'Cancelled by customer' });
              await load();
            } catch (actionError) {
              setError(actionError.message);
            } finally {
              setActionLoading(false);
            }
          }}
        >
          {actionLoading ? 'Cancelling…' : 'Cancel order'}
        </button>
      )}
      {user?.role === 'customer' && orderStatus === 'DELIVERED' && (
        <button
          className="btn-outline ml-2 mt-4"
          disabled={actionLoading}
          onClick={async () => {
            const reason = window.prompt('Please tell us why you want to return this order:');
            if (!reason) return;
            setActionLoading(true);
            try {
              await api.post(`/orders/${order._id}/return`, { reason });
              await load();
            } catch (actionError) {
              setError(actionError.message);
            } finally {
              setActionLoading(false);
            }
          }}
        >
          Request return
        </button>
      )}
    </div>
  );
};

export default OrderDetailPage;
