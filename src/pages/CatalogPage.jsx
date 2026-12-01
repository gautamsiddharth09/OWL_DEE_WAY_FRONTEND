import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import Skeleton from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import { categoryLabel } from '../utils/format';

const CatalogPage = () => {
  const { category } = useParams();
  const [params, setParams] = useSearchParams();
  const location = useSelector((state) => state.location);
  const [data, setData] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);

  const q = params.get('q') || '';
  const sort = params.get('sort') || 'popular';
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const minRating = params.get('minRating') || '';
  const maxDistance = params.get('maxDistance') || '';

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const res = await api.get('/products', {
        params: {
          category: category || undefined,
          q: q || undefined,
          sort,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
          minRating: minRating || undefined,
          maxDistance: maxDistance || undefined,
          lat: location.lat,
          lng: location.lng,
        },
      });
      setData(res.data.data);
      setLoading(false);
    };
    load();
  }, [category, q, sort, minPrice, maxPrice, minRating, maxDistance, location.lat, location.lng]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  return (
    <div className="container-pad py-8">
      <h1 className="text-3xl">{category ? categoryLabel[category] : q ? `Results for “${q}”` : 'All products'}</h1>
      <p className="mt-1 text-sm text-ink/70">Showing nearby listings in {[location.area, location.city].filter(Boolean).join(', ')}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <select value={sort} onChange={(e) => update('sort', e.target.value)} className="max-w-[180px]">
          <option value="popular">Popular</option>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to high</option>
          <option value="price_desc">Price: High to low</option>
        </select>
        <input placeholder="Min ₹" value={minPrice} onChange={(e) => update('minPrice', e.target.value)} className="max-w-[110px]" />
        <input placeholder="Max ₹" value={maxPrice} onChange={(e) => update('maxPrice', e.target.value)} className="max-w-[110px]" />
        <select value={minRating} onChange={(e) => update('minRating', e.target.value)} className="max-w-[140px]">
          <option value="">Any rating</option>
          <option value="4">4★ & above</option>
          <option value="4.5">4.5★ & above</option>
        </select>
        <select value={maxDistance} onChange={(e) => update('maxDistance', e.target.value)} className="max-w-[150px]">
          <option value="">Any distance</option>
          <option value="3">Within 3 km</option>
          <option value="8">Within 8 km</option>
        </select>
      </div>

      {loading ? (
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <div className="mt-10">
          <EmptyState title="No products found" text="Try another search or widen your filters." />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {data.items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default CatalogPage;
