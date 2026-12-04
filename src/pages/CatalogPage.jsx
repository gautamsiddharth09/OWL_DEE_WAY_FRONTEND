import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import Skeleton from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import { categoryLabel } from '../utils/format';

const PAGE_SIZE = 24;

const pageTokens = (currentPage, totalPages) => {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);

  const firstVisible = Math.max(2, currentPage - 2);
  const lastVisible = Math.min(totalPages - 1, currentPage + 2);
  const tokens = [1];
  if (firstVisible > 2) tokens.push('start-gap');
  for (let page = firstVisible; page <= lastVisible; page += 1) tokens.push(page);
  if (lastVisible < totalPages - 1) tokens.push('end-gap');
  tokens.push(totalPages);
  return tokens;
};

const CatalogPage = () => {
  const { category } = useParams();
  const [params, setParams] = useSearchParams();
  const location = useSelector((state) => state.location);
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 0, searchMode: 'all-words' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  const q = params.get('q') || '';
  const sort = params.get('sort') || 'popular';
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const minRating = params.get('minRating') || '';
  const maxDistance = params.get('maxDistance') || '';
  const requestedPage = Number(params.get('page') || 1);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/products', {
          params: {
            category: category || undefined,
            q: q || undefined,
            sort,
            minPrice: minPrice || undefined,
            maxPrice: maxPrice || undefined,
            minRating: minRating || undefined,
            maxDistance: maxDistance || undefined,
            page,
            limit: PAGE_SIZE,
            lat: location.lat,
            lng: location.lng,
          },
        });
        if (active) setData(res.data.data);
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [category, q, sort, minPrice, maxPrice, minRating, maxDistance, page, location.lat, location.lng, retryKey]);

  useEffect(() => {
    if (loading || error) return;
    const lastValidPage = Math.max(1, data.pages || 0);
    if (page <= lastValidPage) return;

    const next = new URLSearchParams(params);
    if (lastValidPage === 1) next.delete('page');
    else next.set('page', String(lastValidPage));
    setParams(next, { replace: true });
  }, [data.pages, error, loading, page, params, setParams]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  const goToPage = (nextPage) => {
    update('page', nextPage === 1 ? '' : String(nextPage));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalPages = data.pages || 0;
  const firstResult = data.total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastResult = Math.min(page * PAGE_SIZE, data.total);

  return (
    <div className="container-pad py-8">
      <h1 className="text-3xl">{category ? categoryLabel[category] : q ? `Results for “${q}”` : 'All products'}</h1>
      {q && data.searchMode === 'some-words' && (
        <p className="mt-2 text-sm text-ink/65" role="status">
          No products matched every word, so these results match one or more words from your search.
        </p>
      )}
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
      ) : error ? (
        <div className="mt-10">
          <EmptyState
            title="Couldn’t load products"
            text={error}
            action={<button type="button" className="btn-primary" onClick={() => setRetryKey((current) => current + 1)}>Try again</button>}
          />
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

      {!loading && !error && data.total > 0 && (
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-beige pt-5 sm:flex-row">
          <p className="text-sm text-ink/65" aria-live="polite">
            Showing <span className="font-semibold text-ink">{firstResult}–{lastResult}</span> of{' '}
            <span className="font-semibold text-ink">{data.total}</span> products
          </p>
          {totalPages > 1 && (
            <nav aria-label="Product result pages" className="flex items-center gap-1">
              <button
                type="button"
                className="inline-flex h-10 items-center gap-1 rounded-xl px-2 text-sm font-semibold text-brown transition hover:bg-beige disabled:cursor-not-allowed disabled:opacity-40 sm:px-3"
                onClick={() => goToPage(page - 1)}
                disabled={page <= 1}
                aria-label="Go to previous page"
              >
                <ChevronLeft size={18} aria-hidden="true" />
                <span className="hidden sm:inline">Previous</span>
              </button>
              {pageTokens(page, totalPages).map((token) => (
                typeof token === 'number' ? (
                  <button
                    key={token}
                    type="button"
                    className={`h-10 min-w-10 rounded-xl px-2 text-sm font-semibold transition ${
                      token === page ? 'bg-brown text-white' : 'text-brown hover:bg-beige'
                    }`}
                    onClick={() => goToPage(token)}
                    aria-label={`Go to page ${token}`}
                    aria-current={token === page ? 'page' : undefined}
                  >
                    {token}
                  </button>
                ) : (
                  <span key={token} className="px-1 text-sm text-ink/50" aria-hidden="true">…</span>
                )
              ))}
              <button
                type="button"
                className="inline-flex h-10 items-center gap-1 rounded-xl px-2 text-sm font-semibold text-brown transition hover:bg-beige disabled:cursor-not-allowed disabled:opacity-40 sm:px-3"
                onClick={() => goToPage(page + 1)}
                disabled={page >= totalPages}
                aria-label="Go to next page"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
};

export default CatalogPage;
