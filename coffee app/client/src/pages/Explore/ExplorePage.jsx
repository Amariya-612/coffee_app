import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  X,
  Coffee,
} from 'lucide-react';
import api from '../../services/api';
import { ProductCard } from '../../components/products/ProductCard';
import { ProductCardSkeleton } from '../../components/common/Loader';
import { Button } from '../../components/common/Button';

const REGION_PILLS = [
  { slug: 'all', label: 'All' },
  { slug: 'sidama', label: 'Sidama' },
  { slug: 'yirgacheffe', label: 'Yirgacheffe' },
  { slug: 'jimma', label: 'Jimma' },
  { slug: 'ethiopian-blend', label: 'Blend' },
];

export const ExplorePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [layout, setLayout] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);

  // Synced filter state
  const search = searchParams.get('search') || '';
  const region = searchParams.get('region') || 'all';
  const category = searchParams.get('category') || 'all';
  const roastLevel = searchParams.get('roastLevel') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'popular';
  const page = Number(searchParams.get('page')) || 1;

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.data || []))
      .catch(() => {});
  }, []);

  const updateParam = useCallback(
    (key, value) => {
      const next = new URLSearchParams(searchParams);
      if (!value || value === 'all') {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      if (key !== 'page') next.delete('page');
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  };

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {
          sort,
          page,
          limit: 8,
          ...(search ? { search } : {}),
          ...(region && region !== 'all' ? { region } : {}),
          ...(category && category !== 'all' ? { category } : {}),
          ...(roastLevel ? { roastLevel } : {}),
          ...(minPrice ? { minPrice } : {}),
          ...(maxPrice ? { maxPrice } : {}),
        };
        const { data } = await api.get('/products', { params });
        setProducts(data.data || []);
        setMeta(data.meta || { page: 1, totalPages: 1, total: 0 });
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [search, region, category, roastLevel, minPrice, maxPrice, sort, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', searchInput.trim());
  };

  const activeFilterCount = [
    category !== 'all' ? category : '',
    roastLevel,
    minPrice,
    maxPrice,
  ].filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-12 space-y-6">
      {/* Header matching Screen 3 */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="w-9 h-9 rounded-full bg-cream-warm border border-beige flex items-center justify-center hover:bg-beige transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-espresso">
              Explore Coffee
            </h1>
            <p className="text-xs text-muted">
              {meta.total} authentic Ethiopian {meta.total === 1 ? 'selection' : 'selections'}
            </p>
          </div>
        </div>

        {/* View Toggle */}
        <div className="hidden sm:flex items-center gap-1 p-1 rounded-full bg-cream-warm border border-beige">
          <button
            type="button"
            onClick={() => setLayout('grid')}
            aria-label="Grid view"
            className={`p-2 rounded-full transition ${
              layout === 'grid' ? 'bg-espresso text-cream' : 'text-muted hover:text-espresso'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setLayout('list')}
            aria-label="List view"
            className={`p-2 rounded-full transition ${
              layout === 'list' ? 'bg-espresso text-cream' : 'text-muted hover:text-espresso'
            }`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} className="relative">
        <Search className="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by coffee name, region, or process..."
          className="w-full pl-11 pr-24 py-3 rounded-2xl bg-white border border-beige text-sm focus:outline-none focus:border-caramel shadow-soft"
        />
        <Button
          type="submit"
          size="sm"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl"
        >
          Search
        </Button>
      </form>

      {/* Region Filter Pills — Matches Screen 3 */}
      <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
        {REGION_PILLS.map((pill) => {
          const active = region.toLowerCase() === pill.slug;
          return (
            <button
              key={pill.slug}
              type="button"
              onClick={() => updateParam('region', pill.slug)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition border ${
                active
                  ? 'bg-espresso text-cream border-espresso shadow-soft'
                  : 'bg-cream-warm text-espresso border-beige hover:border-caramel'
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Sort & Filter Controls — Matches Screen 3 bottom pill bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[170px] max-w-xs">
          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            aria-label="Sort products"
            className="w-full px-4 py-2.5 rounded-2xl bg-white border border-beige text-sm font-semibold text-espresso focus:outline-none focus:border-caramel shadow-soft"
          >
            <option value="popular">Sort by: Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest Arrivals</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-sm font-semibold transition shadow-soft ${
              showFilters || activeFilterCount > 0
                ? 'bg-espresso text-cream border-espresso'
                : 'bg-white text-espresso border-beige hover:border-caramel'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </button>

          {(activeFilterCount > 0 || region !== 'all' || search) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-2xl text-xs font-semibold text-caramel-dark hover:bg-beige/70 transition"
            >
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Expandable Filter Panel */}
      {showFilters && (
        <div className="bg-white rounded-3xl p-5 border border-beige shadow-card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-up">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => updateParam('category', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm focus:outline-none focus:border-caramel"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
              Roast Level
            </label>
            <select
              value={roastLevel}
              onChange={(e) => updateParam('roastLevel', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm focus:outline-none focus:border-caramel"
            >
              <option value="">All Roasts</option>
              <option value="LIGHT">Light</option>
              <option value="MEDIUM">Medium</option>
              <option value="MEDIUM_DARK">Medium-Dark</option>
              <option value="DARK">Dark</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
              Min Price (ETB)
            </label>
            <input
              type="number"
              min="0"
              placeholder="e.g. 100"
              value={minPrice}
              onChange={(e) => updateParam('minPrice', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm focus:outline-none focus:border-caramel"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
              Max Price (ETB)
            </label>
            <input
              type="number"
              min="0"
              placeholder="e.g. 500"
              value={maxPrice}
              onChange={(e) => updateParam('maxPrice', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm focus:outline-none focus:border-caramel"
            />
          </div>
        </div>
      )}

      {/* Product Grid / List */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-3xl border border-beige p-12 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-cream-warm flex items-center justify-center mx-auto">
            <Coffee className="w-7 h-7 text-caramel" />
          </div>
          <h2 className="font-serif text-xl font-bold text-espresso">No coffees matched</h2>
          <p className="text-sm text-muted max-w-sm mx-auto">
            Try adjusting your search keywords, region, or price filter to discover more Ethiopian
            selections.
          </p>
          <Button variant="primary" size="sm" onClick={resetFilters}>
            Show All Coffees
          </Button>
        </div>
      ) : layout === 'list' ? (
        <div className="space-y-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} layout="list" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => updateParam('page', String(page - 1))}
          >
            Previous
          </Button>
          {Array.from({ length: meta.totalPages }).map((_, idx) => {
            const num = idx + 1;
            return (
              <button
                key={num}
                type="button"
                onClick={() => updateParam('page', String(num))}
                className={`w-9 h-9 rounded-full text-sm font-bold transition ${
                  num === page
                    ? 'bg-espresso text-cream'
                    : 'bg-cream-warm text-espresso hover:bg-beige'
                }`}
              >
                {num}
              </button>
            );
          })}
          <Button
            variant="outline"
            size="sm"
            disabled={page >= meta.totalPages}
            onClick={() => updateParam('page', String(page + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};
