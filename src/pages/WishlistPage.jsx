import { useEffect, useState } from 'react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

const WishlistPage = () => {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get('/wishlist').then((res) => setItems(res.data.data.items));
  }, []);
  return (
    <div className="container-pad py-8">
      <h1 className="text-3xl">Wishlist</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default WishlistPage;
