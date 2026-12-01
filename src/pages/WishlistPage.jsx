import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { updateUser } from '../store/authSlice';

const WishlistPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const dispatch = useDispatch();

  useEffect(() => {
    let active = true;
    api.get('/wishlist')
      .then((res) => {
        if (!active) return;
        const products = res.data.data.items || [];
        setItems(products);
        dispatch(updateUser({ wishlist: products.map((product) => product._id) }));
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Could not load your wishlist.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [dispatch]);

  return (
    <div className="container-pad py-8">
      <h1 className="text-3xl">Wishlist</h1>
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading ? (
        <p className="mt-6 text-sm text-ink/60">Loading your saved products…</p>
      ) : items.length ? (
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {items.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onWishlistChange={(productId, saved) => {
                if (!saved) {
                  setItems((current) => current.filter((item) => item._id !== productId));
                }
              }}
            />
          ))}
        </div>
      ) : !error ? (
        <div className="mt-6 rounded-xl bg-cream p-8 text-center">
          <h2 className="text-lg font-semibold text-brown">Your wishlist is empty</h2>
          <p className="mt-2 text-sm text-ink/60">Tap the heart on a product to save it here.</p>
          <Link to="/search" className="btn-primary mt-4 inline-flex">Explore products</Link>
        </div>
      ) : null}
    </div>
  );
};

export default WishlistPage;
