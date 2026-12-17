import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPinned,
  PackageCheck,
  ShieldCheck,
  Store,
  Truck,
  Undo2,
  X,
} from "lucide-react";
import api from "../services/api";
import CategoryCard from "../components/CategoryCard";
import ProductCard from "../components/ProductCard";
import Rating from "../components/Rating";
import Skeleton from "../components/Skeleton";
import UserAvatar from "../components/UserAvatar";

// 17 modify
const optimizeCloudinaryImage = (url) => {
  if (typeof url !== "string" || !url.trim()) return "";

  if (!url.includes("res.cloudinary.com")) return url;

  return url.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_1493/");
};

const getBalancedPopularProducts = (feed) => {
  if (!feed) return [];

  const categories = [feed.food || [], feed.gadgets || [], feed.interior || []];
  const products = [];
  const seen = new Set();
  let index = 0;

  while (products.length < 8) {
    let foundAtIndex = false;
    categories.forEach((items) => {
      const product = items[index];
      if (product && !seen.has(String(product._id))) {
        products.push(product);
        seen.add(String(product._id));
        foundAtIndex = true;
      }
    });
    if (!foundAtIndex) break;
    index += 1;
  }

  (feed.popular || []).forEach((product) => {
    if (products.length < 8 && !seen.has(String(product._id))) {
      products.push(product);
      seen.add(String(product._id));
    }
  });

  return products.slice(0, 8);
};

const HomePage = () => {
  const location = useSelector((state) => state.location);
  const user = useSelector((state) => state.auth.user);
  const canReviewAsBuyer = user?.role === "customer";
  const [data, setData] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [heroIndex, setHeroIndex] = useState(0);
  const [selectedReview, setSelectedReview] = useState(null);
  const reviewDialogRef = useRef(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setError("");
      try {
        const home = await api.get("/products/home", {
          params: { lat: location.lat, lng: location.lng },
        });
        if (active) setData(home.data.data);
      } catch (err) {
        if (active) setError(err.message);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [location.lat, location.lng]);

  useEffect(() => {
    let active = true;
    const loadReviews = async () => {
      setReviewError("");
      try {
        const response = await api.get("/reviews/public");
        if (active) setReviews(response.data.data.items);
      } catch (err) {
        if (active) setReviewError(err.message);
      }
    };
    loadReviews();
    return () => {
      active = false;
    };
  }, []);

  // 17 modify
  const heroImages = Array.isArray(data?.heroImages)
    ? data.heroImages
        .filter((image) => typeof image === "string" && image.trim() !== "")
        .map(optimizeCloudinaryImage)
    : [];

  const activeHeroIndex = heroImages.length ? heroIndex % heroImages.length : 0;

  const popularProducts = getBalancedPopularProducts(data);

  useEffect(() => {
    if (heroImages.length < 2) return undefined;
    const intervalId = window.setInterval(() => {
      setHeroIndex((current) => (current + 1) % heroImages.length);
    }, 4500);
    return () => window.clearInterval(intervalId);
  }, [heroImages.length]);

  useEffect(() => {
    const dialog = reviewDialogRef.current;
    if (selectedReview && dialog && !dialog.open) dialog.showModal();
  }, [selectedReview]);

  const section = (title, items, seeMoreTo) => (
    <section className="container-pad mt-12">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-2xl">{title}</h2>
        {seeMoreTo && (
          <Link
            to={seeMoreTo}
            className="inline-flex items-center gap-1 text-sm font-semibold text-brown hover:text-leaf"
          >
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
      <section aria-label="Featured local collections">
        <div className="px-2 py-2 sm:px-3 sm:py-3">
          <div className="relative mx-auto w-full max-w-[1920px] overflow-hidden rounded-2xl border border-brown/10 bg-[#f7efe0] shadow-card">
            <img
              src={heroImages[0]}
              alt=""
              aria-hidden="true"
              className="invisible block h-auto w-full"
            />
            {/* 17modify */}
            {heroImages.map((image, index) => (
              <img
                key={image}
                src={image}
                alt={`Featured local collection ${index + 1}`}
                aria-hidden={index !== activeHeroIndex}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover object-center transition-[opacity,transform] duration-1000 ease-in-out ${
                  index === activeHeroIndex
                    ? "scale-100 opacity-100"
                    : "scale-105 opacity-0"
                }`}
              />
            ))}
            {heroImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous featured image"
                  className="absolute left-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-brown shadow transition hover:bg-white"
                  onClick={() =>
                    setHeroIndex(
                      (activeHeroIndex - 1 + heroImages.length) %
                        heroImages.length,
                    )
                  }
                >
                  <ChevronLeft size={19} />
                </button>
                <button
                  type="button"
                  aria-label="Next featured image"
                  className="absolute right-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-brown shadow transition hover:bg-white"
                  onClick={() =>
                    setHeroIndex((activeHeroIndex + 1) % heroImages.length)
                  }
                >
                  <ChevronRight size={19} />
                </button>
                <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                  {heroImages.map((image, index) => (
                    <button
                      key={`indicator-${image}-${index}`}
                      type="button"
                      aria-label={`Show featured image ${index + 1}`}
                      aria-current={index === activeHeroIndex}
                      className={`h-2.5 rounded-full transition-all ${index === activeHeroIndex ? "w-6 bg-white" : "w-2.5 bg-white/65"}`}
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
          <CategoryCard
            to="/search"
            title="All Products"
            subtitle="Explore the complete collection"
            image="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=500&q=80"
            tone="white"
          />
        </div>
      </section>

      {error && (
        <p className="container-pad mt-8 text-sm text-red-700">{error}</p>
      )}
      {!data && !error && (
        <div className="container-pad mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      )}

      {data && section("Popular near you", popularProducts)}
      {data &&
        section(
          "Recently added",
          data.newest?.slice(0, 4),
          "/search?sort=newest",
        )}

      <section className="container-pad mt-14">
        <div className="grid gap-8 overflow-hidden rounded-3xl bg-brown p-6 text-cream shadow-card sm:p-9 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:p-11">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-gold">
              Fast & reliable delivery
            </p>
            <h2 className="mt-2 text-3xl leading-tight text-cream sm:text-4xl">
              Your order, our responsibility.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-beige">
              From trusted neighborhood shops to your doorstep, OWL DEE WAY
              makes local shopping easy.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                icon: ShieldCheck,
                title: "Safe & hygienic",
                text: "Thoughtful handling from trusted local shops.",
              },
              {
                icon: PackageCheck,
                title: "Carefully packed",
                text: "Orders prepared with care for the journey.",
              },
              {
                icon: Truck,
                title: "Reliable delivery",
                text: "Dependable same-day delivery around you.",
              },
              {
                icon: Undo2,
                title: "Easy returns",
                text: "Friendly support if something is not right.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-2xl border border-white/10 bg-white/[0.07] p-4"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold/15 text-gold">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-sm font-bold leading-5 text-cream">
                  {title}
                </h3>
                <p className="mt-1 text-xs leading-5 text-beige/80">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-pad mt-14">
        <h2 className="mb-5 text-2xl">How It Works</h2>
        <div className="grid gap-4 md:grid-cols-4">
          {[
            {
              icon: MapPinned,
              title: "Choose your area",
              text: "Enter your location to explore products available for delivery in your area.",
            },
            {
              icon: Store,
              title: "Explore products",
              text: "Discover food, gadgets, interior products and more, all from OWL DEE WAY.",
            },
            {
              icon: Clock3,
              title: "Place your order",
              text: "Order directly from OWL DEE WAY and pay online or choose Cash on Delivery where available.",
            },
            {
              icon: CheckCircle2,
              title: "Delivered to your door",
              text: "We manage sourcing, order processing and delivery to bring your products right to your doorstep.",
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

      <section
        className="mt-14 bg-[#f8efdc] py-9 sm:py-12"
        aria-label="Customer reviews"
      >
        <div className="container-pad mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-gold">
              Kind words from our customers
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl">Customer Reviews</h2>
          </div>
        </div>
        {reviewError && (
          <p className="container-pad mb-4 text-sm text-red-700">
            {reviewError}
          </p>
        )}
        {reviews.length > 0 ? (
          <div className="container-pad">
            <div
              className={`review-marquee overflow-hidden ${selectedReview ? "is-paused" : ""}`}
              role="region"
              aria-label="Customer reviews"
            >
              <div
                className={`review-marquee-track flex w-max ${reviews.length > 1 ? "is-animated" : ""}`}
              >
                {[0, ...(reviews.length > 1 ? [1] : [])].map((copy) => (
                  <ul
                    key={copy}
                    className="flex shrink-0 gap-4 pr-4"
                    aria-hidden={copy === 1 ? "true" : undefined}
                  >
                    {reviews.slice(0, 6).map((review) => (
                      <li
                        key={`${copy}-${review._id}`}
                        className="review-card shrink-0"
                      >
                        <button
                          type="button"
                          tabIndex={copy === 1 ? -1 : undefined}
                          onClick={() => setSelectedReview(review)}
                          aria-label={`Read full review by ${review.customer?.name || "Customer"}`}
                          className="flex h-full w-full flex-col rounded-2xl border border-beige bg-white p-5 text-left shadow-soft transition hover:-translate-y-1 hover:shadow-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brown"
                        >
                          <span className="flex w-full items-center justify-between gap-3">
                            <span className="flex min-w-0 items-center gap-3">
                              <UserAvatar user={review.customer} size="small" />
                              <span className="min-w-0">
                                <span className="block break-words text-sm font-bold text-brown">
                                  {review.customer?.name || "Customer"}
                                </span>
                                {review.verifiedPurchase && (
                                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#edf6eb] px-2 py-1 text-[10px] font-semibold text-leaf">
                                    <BadgeCheck size={12} aria-hidden="true" />{" "}
                                    Verified purchase
                                  </span>
                                )}
                              </span>
                            </span>
                            <Rating value={review.rating} />
                          </span>
                          <span className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-ink/75">
                            “
                            {review.comment ||
                              "Shared a rating for their OWL DEE WAY experience."}
                            ”
                          </span>
                          {review.images?.[0] && (
                            <img
                              src={review.images[0]}
                              alt="Photo shared with this review"
                              className="mt-3 h-12 w-12 rounded-lg object-cover"
                            />
                          )}
                          <span className="mt-auto pt-3 text-xs font-semibold text-brown/70">
                            Read full review →
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="container-pad">
            <p className="rounded-2xl border border-beige bg-white px-5 py-4 text-sm text-ink/70">
              No customer reviews yet. After a delivered order, you can share
              your experience from your order details.
            </p>
          </div>
        )}
        {(!user || canReviewAsBuyer) && (
          <div className="container-pad mt-5">
            <div className="flex flex-col gap-3 rounded-2xl border border-beige bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-bold">Have a delivered order?</h3>
                <p className="mt-1 text-sm text-ink/65">
                  Rate your product and share a comment or photos with other
                  customers.
                </p>
              </div>
              <Link
                to={canReviewAsBuyer ? "/orders" : "/login?next=%2Forders"}
                className="btn-primary shrink-0"
              >
                {canReviewAsBuyer ? "Review your order" : "Sign in to review"}{" "}
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        )}
      </section>

      {selectedReview && (
        <dialog
          ref={reviewDialogRef}
          className="max-h-[85vh] w-[min(92vw,36rem)] overflow-y-auto rounded-3xl border-0 bg-white p-0 shadow-2xl backdrop:bg-black/50"
          aria-label="Full customer review"
          onClose={() => setSelectedReview(null)}
          onClick={(event) => {
            if (event.target === event.currentTarget)
              event.currentTarget.close();
          }}
        >
          <article className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl">
                  {selectedReview.customer?.name || "Customer"}
                </h2>
                {selectedReview.verifiedPurchase && (
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#edf6eb] px-2.5 py-1 text-xs font-semibold text-leaf">
                    <BadgeCheck size={14} aria-hidden="true" /> Verified
                    purchase
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => reviewDialogRef.current?.close()}
                aria-label="Close review"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream text-brown transition hover:bg-beige focus-visible:outline focus-visible:outline-2 focus-visible:outline-brown"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-4">
              <Rating value={selectedReview.rating} size={16} />
            </div>
            <p className="mt-5 whitespace-pre-wrap break-words text-sm leading-7 text-ink/80">
              {selectedReview.comment ||
                "Shared a rating for their OWL DEE WAY experience."}
            </p>
            {selectedReview.images?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-3">
                {selectedReview.images.map((image, index) => (
                  <img
                    key={`${image}-${index}`}
                    src={image}
                    alt={`Photo shared with review ${index + 1}`}
                    className="h-24 w-24 rounded-xl object-cover"
                  />
                ))}
              </div>
            )}
          </article>
        </dialog>
      )}
    </div>
  );
};

export default HomePage;
