import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import Rating from '../components/Rating';

const ShopPage = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  useEffect(() => {
    api.get(`/products/shops/${id}`).then((res) => setData(res.data.data));
  }, [id]);
  if (!data) return null;
  const { shop, products } = data;
  return (
    <div>
      <img src={shop.coverImage} alt="" className="h-48 w-full object-cover sm:h-72" />
      <div className="container-pad py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl">{shop.name}</h1>
          <Rating value={shop.rating} />
        </div>
        <p className="mt-2 max-w-2xl text-ink/70">{shop.description}</p>
        <p className="mt-1 text-sm">{shop.address?.area}, Patna · {shop.openingHours}</p>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
