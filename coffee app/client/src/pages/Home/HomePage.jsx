import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  Star,
  Sparkles,
  Flame,
  Coffee,
  Truck,
  ShieldCheck,
  Mail,
  ChevronRight,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getGreeting } from '../../utils/format';
import { ProductCard } from '../../components/products/ProductCard';
import { ProductCardSkeleton } from '../../components/common/Loader';
import { Button } from '../../components/common/Button';

const HERO_SLIDES = [
  {
    eyebrow: 'New Harvest • Single Origin',
    title: 'Premium Ethiopian Coffee',
    subtitle: 'Fresh. Authentic. Yours.',
    cta: 'Shop Now',
    link: '/explore',
    image: '/images/home-hero.jpg',
  },
  {
    eyebrow: 'Ceremony Tradition',
    title: 'Crafted for the Buna Ritual',
    subtitle: 'Heirloom beans roasted for deep aroma.',
    cta: 'Explore Coffee',
    link: '/explore?category=traditional-coffee',
    image: '/images/coffee-ceremony.jpg',
  },
  {
    eyebrow: 'Special Offer • BUNA10',
    title: '10% Off Your First Bag',
    subtitle: 'Free delivery on orders over ETB 1,500.',
    cta: 'Order Today',
    link: '/explore?sort=popular',
    image: '/images/coffee-sidama.jpg',
  },
];

export const HomePage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [regions, setRegions] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchText, setSearchText] = useState('');
  const [slideIdx, setSlideIdx] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    const loadHomeData = async () => {
      setLoading(true);
      setError('');
      try {
        const [prodRes, catRes, regRes, revRes] = await Promise.all([
          api.get('/products', { params: { sort: 'popular', limit: 8 } }),
          api.get('/categories'),
          api.get('/regions'),
          api.get('/reviews/recent'),
        ]);
        setProducts(prodRes.data.data || []);
        setCategories(catRes.data.data || []);
        setRegions(regRes.data.data || []);
        setReviews(revRes.data.data || []);
      } catch (err) {
        setError(err.message || 'Unable to load storefront data. Please ensure the API server is running.');
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchText.trim();
    navigate(q ? `/explore?search=${encodeURIComponent(q)}` : '/explore');
  };

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const { data } = await api.post('/newsletter', { email: newsletterEmail.trim() });
      toast.success(data.message);
      setNewsletterEmail('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubscribing(false);
    }
  };

  const currentSlide = HERO_SLIDES[slideIdx];
  const displayFirstName = user?.fullName?.split(' ')[0] || 'Coffee Lover';
  const featuredRegions = regions.filter((r) =>
    ['sidama', 'yirgacheffe', 'jimma'].includes(r.slug)
  );
  const displayCategories = categories.filter((c) => c.slug !== 'single-origin').slice(0, 5);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-12 space-y-10 sm:space-y-14">
      {/* Greeting + Mobile Search — Directly echoing Screen 2 */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-espresso">
              Hello, {displayFirstName}{' '}
              <span className="inline-block" aria-hidden="true">
                👋
              </span>
            </h1>
            <p className="text-sm sm:text-base text-muted mt-0.5">{getGreeting()}</p>
          </div>
          <Link
            to="/explore"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-caramel-dark hover:text-espresso transition"
          >
            Browse full catalog <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative md:hidden">
          <Search className="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search coffee..."
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-cream-warm border border-beige text-sm focus:outline-none focus:border-caramel focus:bg-white transition"
          />
        </form>
      </section>

      {/* Hero Banner Card */}
      <section className="relative rounded-3xl overflow-hidden bg-espresso text-cream shadow-elevated min-h-[230px] sm:min-h-[340px] lg:min-h-[400px] flex items-center">
        <img
          src={currentSlide.image}
          alt={currentSlide.title}
          className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-700"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-espresso/95 via-espresso/75 to-espresso/25"
          aria-hidden="true"
        />
        <div className="relative z-10 p-6 sm:p-10 lg:p-14 max-w-xl space-y-3 sm:space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/20 border border-gold/40 text-gold-soft text-[11px] sm:text-xs font-semibold tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            {currentSlide.eyebrow}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.12] tracking-tight">
            {currentSlide.title}
          </h2>
          <p className="text-sm sm:text-base text-cream/85">{currentSlide.subtitle}</p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to={currentSlide.link}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gold-soft text-espresso font-bold text-sm hover:bg-gold transition shadow-md"
            >
              {currentSlide.cta}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/explore"
              className="hidden sm:inline-flex items-center gap-2 px-5 py-3 rounded-full border border-cream/40 text-cream font-semibold text-sm hover:bg-cream/10 transition"
            >
              Explore Coffee
            </Link>
          </div>
        </div>

        {/* Carousel dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 sm:left-14 sm:translate-x-0 z-10 flex items-center gap-2">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`Show banner slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === slideIdx ? 'w-7 bg-gold-soft' : 'w-2 bg-cream/45 hover:bg-cream/75'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Error banner if API unreachable */}
      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 text-sm">
          <strong>Connection notice:</strong> {error}
        </div>
      )}

      {/* Categories Circular Row — Matches Screen 2 */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-espresso">Categories</h2>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-muted hover:text-espresso transition"
          >
            See all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex gap-4 sm:gap-6 overflow-x-auto hide-scrollbar pb-2">
          {displayCategories.map((cat) => (
            <Link
              key={cat.id}
              to={`/explore?category=${encodeURIComponent(cat.slug)}`}
              className="group flex flex-col items-center gap-2 shrink-0 w-20 sm:w-28 text-center"
            >
              <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full p-1 bg-white border border-beige shadow-soft group-hover:border-gold group-hover:shadow-card transition">
                <img
                  src={cat.image || '/images/cat-espresso.jpg'}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full rounded-full object-cover group-hover:scale-105 transition duration-300"
                />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-espresso leading-tight group-hover:text-caramel-dark transition">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular / Featured Products */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-espresso">
              Popular Products
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-0.5">
              Freshly roasted favorites loved by coffee enthusiasts
            </p>
          </div>
          <Link
            to="/explore?sort=popular"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-muted hover:text-espresso transition"
          >
            See all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : products.slice(0, 8).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>
      </section>

      {/* Coffee Collections by Region (Sidama, Yirgacheffe, Jimma) */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-caramel">
              Origin Collections
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-espresso mt-1">
              Explore by Ethiopian Region
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(featuredRegions.length ? featuredRegions : regions.slice(0, 3)).map((reg) => (
            <Link
              key={reg.id}
              to={`/explore?region=${encodeURIComponent(reg.slug)}`}
              className="group relative rounded-3xl overflow-hidden bg-espresso text-cream shadow-card min-h-[250px] flex flex-col justify-end"
            >
              <img
                src={reg.image || '/images/coffee-sidama.jpg'}
                alt={`${reg.name} coffee region`}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso/95 via-espresso/50 to-transparent" />
              <div className="relative z-10 p-6">
                {reg.altitude && (
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-gold/25 border border-gold/40 text-gold-soft text-[11px] font-semibold mb-2">
                    {reg.altitude}
                  </span>
                )}
                <h3 className="font-serif text-2xl font-bold">{reg.name}</h3>
                <p className="text-xs sm:text-sm text-cream/80 mt-1 line-clamp-2">
                  {reg.flavorProfile || reg.description}
                </p>
                <span className="inline-flex items-center gap-1 text-gold-soft text-xs font-bold mt-3 group-hover:translate-x-1 transition">
                  Shop {reg.name} <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Ethiopian Coffee Culture Section */}
      <section className="rounded-3xl overflow-hidden bg-white border border-beige shadow-card grid grid-cols-1 lg:grid-cols-2">
        <div className="relative min-h-[260px] lg:min-h-full">
          <img
            src="/images/coffee-ceremony.jpg"
            alt="Traditional Ethiopian Buna coffee ceremony"
            loading="lazy"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso/50 to-transparent lg:hidden" />
        </div>
        <div className="p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-caramel">
            <Flame className="w-4 h-4" />
            The Buna Ceremony
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-espresso leading-tight">
            More Than Coffee — A Celebration of Community
          </h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            In Ethiopia, hospitality begins with the aroma of freshly roasted green beans poured
            from a traditional clay <em>jebena</em> across three rounds: <strong>Abol</strong>,{' '}
            <strong>Tona</strong>, and <strong>Baraka</strong>. Every Buna Coffee pack honors that
            centuries-old craft.
          </p>
          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              { icon: Coffee, label: 'Small-Batch Roasted' },
              { icon: Truck, label: 'Fresh Local Delivery' },
              { icon: ShieldCheck, label: 'Verified Checkout' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="p-3 rounded-2xl bg-cream border border-beige/80 text-center space-y-1.5"
              >
                <Icon className="w-5 h-5 text-caramel mx-auto" />
                <p className="text-[11px] font-semibold text-espresso leading-tight">{label}</p>
              </div>
            ))}
          </div>
          <div className="pt-2">
            <Link to="/explore?category=traditional-coffee">
              <Button variant="primary" size="md">
                Shop Ceremony Pack <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Special Offer Strip */}
      <section className="rounded-3xl bg-espresso text-cream overflow-hidden relative">
        <div className="h-[14px] ethiopian-border opacity-70" />
        <div className="p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-block px-3 py-1 rounded-full bg-gold/20 text-gold-soft text-xs font-bold">
              Limited Demo Offer
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              Save 10% With Code <span className="text-gold-soft">BUNA10</span>
            </h2>
            <p className="text-sm text-cream/75">
              Enjoy free standard delivery across Ethiopia on orders over ETB 1,500. Apply{' '}
              <strong>BUNA10</strong> or <strong>WELCOME15</strong> at checkout.
            </p>
          </div>
          <Link to="/explore">
            <Button variant="gold" size="lg">
              Shop Offers <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
        <div className="h-[14px] ethiopian-border opacity-70" />
      </section>

      {/* Customer Reviews (clearly labeled demonstration reviews) */}
      {reviews.length > 0 && (
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-caramel">
                Community Notes
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-espresso mt-1">
                What Coffee Lovers Say
              </h2>
            </div>
            <span className="text-xs text-muted">
              Includes demonstration sample reviews
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {reviews.slice(0, 3).map((rev) => (
              <div
                key={rev.id}
                className="bg-white rounded-3xl p-5 border border-beige shadow-soft flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-0.5 mb-3">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-gold text-gold" />
                    ))}
                  </div>
                  <p className="text-sm text-espresso/85 leading-relaxed">“{rev.comment}”</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-beige/70">
                  <span className="text-sm font-bold text-espresso">
                    {rev.user?.fullName || 'Buna Member'}
                  </span>
                  {rev.product && (
                    <Link
                      to={`/products/${rev.product.id}`}
                      className="text-xs font-semibold text-caramel-dark hover:underline"
                    >
                      {rev.product.name}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Newsletter Subscription */}
      <section className="bg-cream-warm border border-beige rounded-3xl p-6 sm:p-10 text-center max-w-3xl mx-auto">
        <div className="w-12 h-12 rounded-2xl bg-espresso text-gold-soft flex items-center justify-center mx-auto mb-4">
          <Mail className="w-5 h-5" />
        </div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-espresso">
          Join the Buna Coffee Journal
        </h2>
        <p className="text-sm text-muted mt-2 max-w-md mx-auto">
          Receive fresh harvest alerts from Sidama, Yirgacheffe, and Jimma, brewing guides, and
          exclusive offers.
        </p>
        <form
          onSubmit={handleNewsletter}
          className="mt-6 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
        >
          <input
            type="email"
            required
            value={newsletterEmail}
            onChange={(e) => setNewsletterEmail(e.target.value)}
            placeholder="you@example.com"
            className="flex-1 px-4 py-3 rounded-2xl bg-white border border-beige text-sm focus:outline-none focus:border-caramel"
          />
          <Button type="submit" loading={subscribing} size="md" className="rounded-2xl px-6">
            Subscribe
          </Button>
        </form>
      </section>
    </div>
  );
};
