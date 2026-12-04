import { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, House, Search, Smartphone, TrendingUp, Utensils, X } from 'lucide-react';
import { useSelector } from 'react-redux';
import { t } from '../utils/i18n';
import api from '../services/api';
import { inr } from '../utils/format';

const highlightedName = (name, query) => {
  const index = name.toLocaleLowerCase().indexOf(query.toLocaleLowerCase());
  if (index < 0) return name;
  return (
    <>
      {name.slice(0, index)}
      <mark className="rounded bg-gold/30 text-inherit">{name.slice(index, index + query.length)}</mark>
      {name.slice(index + query.length)}
    </>
  );
};

const SearchBar = ({ large = false }) => {
  const [q, setQ] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState('');
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const navigate = useNavigate();
  const language = useSelector((state) => state.ui.language);
  const suggestionsId = useId();
  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const searchTerm = q.trim();
  const showSuggestions = focused && searchTerm.length >= 2;
  const showQuickSuggestions = focused && searchTerm.length < 2;
  const quickCategories = [
    { label: 'Food', to: '/category/food', Icon: Utensils },
    { label: 'Gadgets', to: '/category/gadgets', Icon: Smartphone },
    { label: 'Interior', to: '/category/interior', Icon: House },
  ];
  const trendingSearches = ['Cakes', 'Earbuds', 'Table lamps'];

  useEffect(() => {
    if (!focused) return undefined;
    const closeIfOutside = (event) => {
      if (!searchRef.current?.contains(event.target)) setFocused(false);
    };
    document.addEventListener('pointerdown', closeIfOutside);
    return () => document.removeEventListener('pointerdown', closeIfOutside);
  }, [focused]);

  useEffect(() => {
    let active = true;
    if (!focused || searchTerm.length < 2) {
      setSuggestions([]);
      setSuggestionsLoading(false);
      setSuggestionsError('');
      setActiveIndex(-1);
      return () => { active = false; };
    }

    const controller = new AbortController();
    setSuggestions([]);
    setSuggestionsLoading(true);
    setSuggestionsError('');
    setActiveIndex(-1);

    const timerId = window.setTimeout(async () => {
      try {
        const response = await api.get('/products', {
          params: { q: searchTerm, limit: 6, sort: 'popular' },
          signal: controller.signal,
        });
        if (active) setSuggestions(response.data.data.items);
      } catch (requestError) {
        if (active && requestError.code !== 'ERR_CANCELED') setSuggestionsError(requestError.message);
      } finally {
        if (active) setSuggestionsLoading(false);
      }
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timerId);
      controller.abort();
    };
  }, [focused, searchTerm]);

  const submit = (event) => {
    event.preventDefault();
    if (!searchTerm) return;
    setFocused(false);
    setActiveIndex(-1);
    navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape' && showSuggestions) {
      event.preventDefault();
      setFocused(false);
      setActiveIndex(-1);
    } else if (event.key === 'ArrowDown' && suggestions.length > 0) {
      event.preventDefault();
      setActiveIndex((current) => (current + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp' && suggestions.length > 0) {
      event.preventDefault();
      setActiveIndex((current) => (current <= 0 ? suggestions.length - 1 : current - 1));
    } else if (event.key === 'Enter' && activeIndex >= 0 && suggestions[activeIndex]) {
      event.preventDefault();
      setFocused(false);
      navigate(`/product/${suggestions[activeIndex]._id}`);
    }
  };

  return (
    <form
      onSubmit={submit}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      ref={searchRef}
      className={`relative ${large ? 'w-full' : 'w-full max-w-xl'}`}
    >
      <Search
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brown/50"
        size={18}
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        value={q}
        onChange={(event) => {
          const value = event.target.value;
          setQ(value);
          setSuggestions([]);
          setSuggestionsError('');
          setActiveIndex(-1);
          setSuggestionsLoading(value.trim().length >= 2);
        }}
        onFocus={() => setFocused(true)}
        onKeyDown={handleKeyDown}
        placeholder={t(language, 'search')}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showSuggestions || showQuickSuggestions}
        aria-controls={suggestionsId}
        aria-activedescendant={activeIndex >= 0 ? `${suggestionsId}-option-${activeIndex}` : undefined}
        autoComplete="off"
        maxLength={100}
        className={`${large ? 'h-14 rounded-2xl pl-11 pr-10 text-base shadow-soft' : 'h-11 pl-10 pr-10'}`}
      />
      {q && (
        <button
          type="button"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-ink/50 hover:bg-beige hover:text-brown"
          onClick={() => {
            setQ('');
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
      {showQuickSuggestions && (
        <div
          id={suggestionsId}
          className="absolute left-0 right-0 top-full z-[70] mt-2 overflow-hidden rounded-2xl border border-brown/10 bg-white p-4 text-ink shadow-card"
        >
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brown/55">Browse categories</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {quickCategories.map(({ label, to, Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setFocused(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-cream px-2 py-2.5 text-xs font-semibold text-brown transition hover:bg-beige"
                >
                  <Icon size={14} aria-hidden="true" />
                  {label}
                </Link>
              ))}
            </div>
          </div>
          <div className="mt-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brown/55">Trending searches</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {trendingSearches.map((term) => (
                <Link
                  key={term}
                  to={`/search?q=${encodeURIComponent(term)}`}
                  onClick={() => setFocused(false)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brown/10 px-3 py-1.5 text-xs text-ink/75 transition hover:border-gold hover:bg-cream"
                >
                  <TrendingUp size={13} aria-hidden="true" />
                  {term}
                  <ArrowRight size={12} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
      {showSuggestions && (
        <div
          id={suggestionsId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-[70] mt-2 overflow-hidden rounded-2xl border border-beige bg-white text-ink shadow-card"
        >
          {suggestionsLoading ? (
            <p className="px-4 py-3 text-sm text-ink/60" role="status">Searching products…</p>
          ) : suggestionsError ? (
            <p className="px-4 py-3 text-sm text-red-700" role="alert">{suggestionsError}</p>
          ) : suggestions.length > 0 ? (
            <>
              {suggestions.map((product, index) => (
                <Link
                  key={product._id}
                  to={`/product/${product._id}`}
                  id={`${suggestionsId}-option-${index}`}
                  role="option"
                  aria-selected={activeIndex === index}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => {
                    setFocused(false);
                    setActiveIndex(-1);
                  }}
                  className={`flex items-center gap-3 border-b border-beige/70 px-3 py-2.5 last:border-0 ${
                    activeIndex === index ? 'bg-cream' : 'hover:bg-cream'
                  }`}
                >
                  <img
                    src={product.images?.[0]}
                    alt=""
                    className="h-12 w-12 shrink-0 rounded-lg bg-cream object-contain"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">
                      {highlightedName(product.name, searchTerm)}
                    </span>
                    <span className="mt-0.5 block text-xs text-ink/60">{inr(product.price)}</span>
                  </span>
                </Link>
              ))}
              <button
                type="submit"
                className="w-full px-4 py-3 text-left text-xs font-semibold text-brown hover:bg-cream"
              >
                View all results for “{searchTerm}”
              </button>
            </>
          ) : (
            <p className="px-4 py-3 text-sm text-ink/60">No matching products found.</p>
          )}
        </div>
      )}
    </form>
  );
};

export default SearchBar;
