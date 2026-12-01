import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import { formatWhen, inr, orderStatusOf, statusLabel } from '../utils/format';
import ServiceRatingInput from '../components/ServiceRatingInput';

const STEPS = ['NEW_ORDER', 'PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];
const CUSTOMER_CANCEL = ['NEW_ORDER', 'PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED'];

const OrderDetailPage = () => {
  const { id } = useParams();
  const user = useSelector((state) => state.auth.user);
  const [order, setOrder] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [review, setReview] = useState({
    qualityRating: 5,
    sellerRating: 5,
    deliveryRating: 5,
    comment: '',
  });
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');

  const load = async () => {
    try {
      const [orderResponse, timelineResponse] = await Promise.all([
        api.get(`/orders/${id}`),
        api.get(`/orders/${id}/timeline`),
      ]);
      setOrder(orderResponse.data.data.order);
      setTimeline(timelineResponse.data.data.items);
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  useEffect(() => {
    load();
    const intervalId = window.setInterval(load, 15000);
    return () => window.clearInterval(intervalId);
  }, [id]);

  if (!order) return <div className="container-pad py-16">{error || 'Loading…'}</div>;
  const orderStatus = orderStatusOf(order);
  const current = STEPS.indexOf(orderStatus);

  return (
    <div className="container-pad max-w-3xl py-8">
      <p className="text-xs uppercase tracking-widest text-gold">Order confirmation</p>
      <h1 className="text-3xl">{order.orderNumber}</h1>
      <p className="mt-1 text-sm">
        {statusLabel[orderStatus]} · {inr(order.pricing.total)} · {order.paymentMethod === 'cod' ? 'Cash on delivery' : order.paymentMethod}
      </p>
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
        <form
          className="card mt-6 space-y-3 p-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setReviewLoading(true);
            setReviewError('');
            setReviewMessage('');
            try {
              await api.post('/reviews', {
                orderId: order._id,
                productId: order.items[0].product,
                ...review,
              });
              setReviewMessage('Your review has been saved. You can update the ratings and submit again.');
            } catch (submitError) {
              setReviewError(submitError.message);
            } finally {
              setReviewLoading(false);
            }
          }}
        >
          <div>
            <h2 className="text-lg">Review your experience</h2>
            <p className="text-sm text-ink/60">Rate each part of the service separately.</p>
          </div>
          <ServiceRatingInput
            label="Product quality"
            value={review.qualityRating}
            onChange={(qualityRating) => setReview({ ...review, qualityRating })}
          />
          <ServiceRatingInput
            label="Seller service"
            value={review.sellerRating}
            onChange={(sellerRating) => setReview({ ...review, sellerRating })}
          />
          <ServiceRatingInput
            label="Delivery service"
            value={review.deliveryRating}
            onChange={(deliveryRating) => setReview({ ...review, deliveryRating })}
          />
          <textarea
            rows="3"
            value={review.comment}
            onChange={(e) => setReview({ ...review, comment: e.target.value })}
            placeholder="Tell us what went well or what could be improved"
          />
          {reviewError && <p className="text-sm text-red-600">{reviewError}</p>}
          {reviewMessage && <p className="text-sm text-leaf">{reviewMessage}</p>}
          <button className="btn-primary" disabled={reviewLoading}>
            {reviewLoading ? 'Saving…' : reviewMessage ? 'Update review' : 'Submit review'}
          </button>
        </form>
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
