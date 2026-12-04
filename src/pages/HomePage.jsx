import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Clock3, MapPinned, Store } from 'lucide-react';
import api from '../services/api';
import SearchBar from '../components/SearchBar';
import LocationPicker from '../components/LocationPicker';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import Rating from '../components/Rating';
import Skeleton from '../components/Skeleton';
import { t } from '../utils/i18n';

const HomePage = () => {
  const location = useSelector((state) => state.location);
  const language = useSelector((state) => state.ui.language);
  const user = useSelector((state) => state.auth.user);
  const canReviewAsBuyer = user?.role === 'customer';
  const [data, setData] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const [home, reviewRes] = await Promise.all([
          api.get('/products/home', { params: { lat: location.lat, lng: location.lng } }),
          api.get('/reviews/public'),
        ]);
        setData(home.data.data);
        setReviews(reviewRes.data.data.items);
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, [location.lat, location.lng]);

  const heroImages = data?.heroImages?.length
    ? data.heroImages
    : ['https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=1200&q=85'];
  const activeHeroIndex = heroIndex % heroImages.length;

  useEffect(() => {
    if (heroImages.length < 2) return undefined;
    const intervalId = window.setInterval(() => {
      setHeroIndex((current) => (current + 1) % heroImages.length);
    }, 4500);
    return () => window.clearInterval(intervalId);
  }, [heroImages.length]);

  const section = (title, items, seeMoreTo) => (
    <section className="container-pad mt-12">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-2xl">{title}</h2>
        {seeMoreTo && (
          <Link to={seeMoreTo} className="inline-flex items-center gap-1 text-sm font-semibold text-brown hover:text-leaf">
            See more <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {items?.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );

  return (
    <div>
      <section className="bg-cream">
        <div className="container-pad grid items-center gap-8 py-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">{t(language, 'tagline')}</p>
            <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">{t(language, 'hero')}</h1>
            <p className="mt-4 max-w-lg text-ink/70">
              Food, gadgets and interiors from trusted shops near you in {location.city || 'your area'}. Direct from local sellers, without extra hops.
            </p>
            <div className="mt-6 space-y-3">
              <div className="rounded-2xl bg-white p-3 shadow-soft">
                <LocationPicker />
              </div>
              <SearchBar large />
            </div>
          </div>
          <div className="relative h-72 overflow-hidden rounded-3xl shadow-card sm:h-96">
            {heroImages.map((image, index) => (
              <img
                key={`${image}-${index}`}
                src={image}
                alt={`Featured collection ${index + 1}`}
                aria-hidden={index !== activeHeroIndex}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${index === activeHeroIndex ? 'opacity-100' : 'opacity-0'}`}
              />
            ))}
            {heroImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous hero image"
                  className="absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-brown shadow"
                  onClick={() => setHeroIndex((activeHeroIndex - 1 + heroImages.length) % heroImages.length)}
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  aria-label="Next hero image"
                  className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-brown shadow"
                  onClick={() => setHeroIndex((activeHeroIndex + 1) % heroImages.length)}
                >
                  <ChevronRight size={20} />
                </button>
                <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
                  {heroImages.map((image, index) => (
                    <button
                      key={`indicator-${image}-${index}`}
                      type="button"
                      aria-label={`Show hero image ${index + 1}`}
                      aria-current={index === activeHeroIndex}
                      className={`h-2.5 rounded-full transition-all ${index === activeHeroIndex ? 'w-6 bg-white' : 'w-2.5 bg-white/60'}`}
                      onClick={() => setHeroIndex(index)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="container-pad mt-8">
        <h2 className="mb-4 text-2xl">Product by Category</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <CategoryCard
            to="/category/food"
            title="Food & Bakery"
            subtitle="Cakes, meats, groceries and meals"
            image="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=500&q=80"
          />
          <CategoryCard
            to="/category/gadgets"
            title="Gadgets & Electronics"
            subtitle="Phones, audio and accessories"
            image="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=500&q=80"
            tone="white"
          />
          <CategoryCard
            to="/category/interior"
            title="Interior & Home"
            subtitle="Furniture, lights and home decor"
            image="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=500&q=80"
          />
        </div>
      </section>

      {error && <p className="container-pad mt-8 text-sm text-red-700">{error}</p>}
      {!data && !error && (
        <div className="container-pad mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      )}

      {data && section('Popular near you', data.popular)}
      {data && section('Recently added', data.newest?.slice(0, 4), '/search?sort=newest')}

      
<section className="container-pad mt-12 overflow-hidden rounded-3xl bg-brown p-8 text-cream sm:p-12">
  <p className="text-gold">Fast & Reliable Delivery</p>
  <h2 className="mt-2 text-3xl text-cream">
    Your order, our responsibility.
  </h2>
  <p className="mt-3 max-w-xl text-beige">
    From sourcing products from trusted local shops to delivering them
    to your doorstep, OWL DEE WAY handles everything. Food, gadgets
    and interior products, all in one place.
  </p>
</section>

<section className="container-pad mt-12">
  <h2 className="mb-4 text-2xl">How it works</h2>
  <div className="grid gap-4 md:grid-cols-4">
    {[
      {
        icon: MapPinned,
        title: 'Choose your area',
        text: 'Enter your location to explore products available for delivery in your area.',
      },
      {
        icon: Store,
        title: 'Explore products',
        text: 'Discover food, gadgets, interior products and more, all from OWL DEE WAY.',
      },
      {
        icon: Clock3,
        title: 'Place your order',
        text: 'Order directly from OWL DEE WAY and pay online or choose Cash on Delivery where available.',
      },
      {
        icon: CheckCircle2,
        title: 'Delivered to your door',
        text: 'We manage sourcing, order processing and delivery to bring your products right to your doorstep.',
      },
    ].map((step) => (
      <div key={step.title} className="card p-5">
        <step.icon className="text-gold" />
        <h3 className="mt-3 text-base">{step.title}</h3>
        <p className="mt-1 text-sm text-ink/70">{step.text}</p>
      </div>
    ))}
  </div>
</section>

      <section className="mt-12 bg-[#fbf2dc] py-8 sm:py-10" aria-label="Customer reviews">
        <div className="container-pad mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">Kind words from our customers</p>
            <h2 className="mt-1 text-2xl">Customer reviews</h2>
          </div>
        </div>
        {reviews.length > 0 ? (
          <div className="customer-review-viewport overflow-hidden">
            <div className="customer-review-marquee flex w-max">
              {[0, 1].map((copy) => (
                <ul
                  key={copy}
                  className="flex shrink-0 gap-4 pr-4"
                  aria-hidden={copy === 1}
                >
                  {reviews.map((review) => (
                    <li key={`${copy}-${review._id}`} className="w-[320px] sm:w-[400px]">
                      <article className="flex h-full items-center gap-3 rounded-2xl border border-beige bg-white px-4 py-3 shadow-soft">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="max-w-32 truncate text-sm font-bold text-brown">
                              {review.customer?.name || 'Customer'}
                            </p>
                            <Rating value={review.rating} />
                          </div>
                          <p className="mt-1 truncate text-sm text-ink/75" title={review.comment || ''}>
                            {review.comment || 'Shared a rating for their OWL DEE WAY experience.'}
                          </p>
                        </div>
                        {review.verifiedPurchase && (
                          <span className="shrink-0 rounded-full bg-[#edf6eb] px-2 py-1 text-[10px] font-semibold text-leaf">
                            Verified
                          </span>
                        )}
                        {review.images?.[0] && (
                          <img
                            src={review.images[0]}
                            alt="Photo shared with customer review"
                            className="h-9 w-9 shrink-0 rounded-lg object-cover"
                          />
                        )}
                      </article>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ) : (
          <div className="container-pad">
            <p className="rounded-2xl border border-beige bg-white px-5 py-4 text-sm text-ink/70">
              No customer reviews yet. After a delivered order, you can share your experience from your order details.
            </p>
          </div>
        )}
        {(!user || canReviewAsBuyer) && (
          <div className="container-pad mt-5">
            <div className="flex flex-col gap-3 rounded-2xl border border-beige bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-bold">Have a delivered order?</h3>
                <p className="mt-1 text-sm text-ink/65">Rate your product and share a comment or photos with other customers.</p>
              </div>
              <Link
                to={canReviewAsBuyer ? '/orders' : '/login?next=%2Forders'}
                className="btn-primary shrink-0"
              >
                {canReviewAsBuyer ? 'Review your order' : 'Sign in to review'} <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        )}
      </section>

    </div>
  );
};

export default HomePage;
