import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import api from '../services/api';
import { inr, orderStatusOf, statusLabel } from '../utils/format';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const dispatch = useDispatch();

  useEffect(() => {
    api.get('/orders/mine').then((res) => setOrders(res.data.data.items));
  }, []);

  return (
    <div className="container-pad py-8">
      <h1 className="text-3xl">Orders</h1>
      <div className="mt-5 space-y-3">
        {orders.map((order) => (
          <article key={order._id} className="card flex items-center justify-between gap-3 p-4">
            <Link to={`/orders/${order._id}`} className="flex flex-1 items-center justify-between">
            <div>
              <p className="font-heading text-brown">{order.orderNumber}</p>
              <p className="text-sm text-ink/70">{order.shop?.name} · {statusLabel[orderStatusOf(order)]}</p>
            </div>
            <p className="font-semibold">{inr(order.pricing?.total)}</p>
            </Link>
            {orderStatusOf(order) === 'DELIVERED' && (
              <div className="flex shrink-0 gap-2">
                <Link to={`/orders/${order._id}#review`} className="btn-primary py-1 text-xs">
                  Write review
                </Link>
                <button
                  className="btn-outline py-1 text-xs"
                  onClick={async () => {
                    const res = await api.post(`/orders/${order._id}/reorder`);
                    const { shopId, items } = res.data.data;
                    for (const item of items) {
                      dispatch(addToCart({
                        productId: item.productId,
                        shopId,
                        name: item.name,
                        price: item.price,
                        image: item.image,
                        shopName: 'Previous shop',
                        quantity: item.quantity,
                      }));
                    }
                    window.location.assign('/cart');
                  }}
                >
                  Reorder
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
};

export default OrdersPage;
