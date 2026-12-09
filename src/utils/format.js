export const inr = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value || 0);

export const shippingFeeForSubtotal = (subtotal) => (subtotal < 499 ? 49 : 0);

export const categoryLabel = {
  food: 'Food & Bakery',
  gadgets: 'Gadgets & Electronics',
  interior: 'Interior & Home Essentials',
  all_products: 'All Products',
};

export const statusLabel = {
  received: 'Order Received',
  seller_notified: 'Seller Notified',
  accepted: 'Seller Accepted',
  preparing: 'Preparing / Packing',
  ready: 'Ready for Pickup',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  NEW_ORDER: 'New order',
  PENDING: 'Pending review',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Processing',
  PACKED: 'Packed',
  SHIPPED: 'Shipped',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
  DELIVERY_FAILED: 'Delivery failed',
  RETURN_REQUESTED: 'Return requested',
  RETURN_APPROVED: 'Return approved',
  RETURNED: 'Returned',
  REFUND_INITIATED: 'Refund initiated',
  REFUNDED: 'Refunded',
};

const legacyStatus = {
  received: 'NEW_ORDER',
  seller_notified: 'NEW_ORDER',
  accepted: 'CONFIRMED',
  preparing: 'PROCESSING',
  ready: 'PACKED',
  out_for_delivery: 'OUT_FOR_DELIVERY',
  delivered: 'DELIVERED',
  cancelled: 'CANCELLED',
};

export const orderStatusOf = (order) => order?.orderStatus || legacyStatus[order?.status] || order?.status;

export const formatWhen = (value) =>
  value ? new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';
