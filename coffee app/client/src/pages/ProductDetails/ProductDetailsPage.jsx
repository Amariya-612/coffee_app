import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronLeft,
  Heart,
  Star,
  Flame,
  Droplets,
  Sprout,
  Minus,
  Plus,
  ShoppingCart,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatETB, formatRoast, getDisplayUnitPrice } from '../../utils/format';
import { PageLoader } from '../../components/common/Loader';
import { Button } from '../../components/common/Button';
import { ProductCard } from '../../components/products/ProductCard';

export const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('250g');
  const [sugar, setSugar] = useState('Normal');
  const [milk, setMilk] = useState('With Milk');
  const [grind, setGrind] = useState('Whole Bean');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  // Review form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const loadProduct = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${id}`);
        const p = data.data.product;
        setProduct(p);
        setRelated(data.data.relatedProducts || []);
        setActiveImage(p.image);
        setSelectedSize(p.availableWeights?.[0] || p.weight || '250g');
        setQuantity(1);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  if (loading) return <PageLoader message="Loading coffee details..." />;

  if (!product) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-espresso">Product Not Found</h1>
        <p className="text-sm text-muted">
          This coffee selection may have been moved or is no longer available.
        </p>
        <Link to="/explore">
          <Button>Explore All Coffees</Button>
        </Link>
      </div>
    );
  }

  const saved = isWishlisted(product.id);
  const outOfStock = product.stock < 1;
  const unitPrice = getDisplayUnitPrice(product.price, selectedSize);
  const gallery =
    product.gallery?.length > 0 ? product.gallery : [product.image];

  const handleAddToCart = async () => {
    setAdding(true);
    const customization = product.isDrink ? { sugar, milk } : { grind };
    await addToCart(product, quantity, selectedSize, customization);
    setAdding(false);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info('Please sign in to submit a review.');
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${product.id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment,
      });
      setProduct((prev) => {
        const others = (prev.reviews || []).filter((r) => r.userId !== data.data.userId);
        const nextReviews = [data.data, ...others];
        const avg =
          nextReviews.reduce((sum, r) => sum + Number(r.rating), 0) / nextReviews.length;
        return {
          ...prev,
          reviews: nextReviews,
          reviewCount: nextReviews.length,
          avgRating: Number(avg.toFixed(1)),
        };
      });
      setReviewComment('');
      toast.success('Thank you for your review!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16 space-y-12">
      {/* Main Product Showcase — Screen 4 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        {/* Left: Image Gallery */}
        <div className="space-y-3">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-cream-warm shadow-card border border-beige">
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="absolute top-4 left-4 w-10 h-10 rounded-full bg-espresso/75 text-cream backdrop-blur-xs flex items-center justify-center hover:bg-espresso transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-espresso/75 text-cream backdrop-blur-xs flex items-center justify-center hover:bg-espresso transition"
            >
              <Heart
                className={`w-5 h-5 ${saved ? 'fill-red-500 text-red-500' : 'text-cream'}`}
              />
            </button>
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-3 overflow-x-auto hide-scrollbar">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 transition ${
                    activeImage === imgUrl ? 'border-espresso shadow-soft' : 'border-beige opacity-75'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} preview ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info & Controls */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-caramel uppercase tracking-wider mb-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>{product.region?.name} Region</span>
              <span>•</span>
              <span>{product.category?.name}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-espresso">
              {product.name}
            </h1>

            <div className="flex items-center flex-wrap gap-3 mt-2.5">
              <span className="inline-flex items-center gap-1 text-sm">
                <Star className="w-4 h-4 fill-gold text-gold" />
                <strong className="text-espresso">{Number(product.avgRating || 4.8).toFixed(1)}</strong>
                <span className="text-muted">({product.reviewCount || 0} reviews)</span>
              </span>
              <span className="w-1 h-1 rounded-full bg-beige" />
              {outOfStock ? (
                <span className="text-xs font-bold text-red-700 bg-red-50 px-2.5 py-0.5 rounded-full">
                  Out of Stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  In stock ({product.stock} available)
                </span>
              )}
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-espresso">{formatETB(unitPrice)}</span>
            {product.compareAtPrice && selectedSize === product.weight && (
              <span className="text-base text-muted line-through">
                {formatETB(product.compareAtPrice)}
              </span>
            )}
          </div>

          <p className="text-sm sm:text-base text-espresso/85 leading-relaxed">
            {product.description}
          </p>

          {/* Coffee Spec Strip — Matches Screen 4 (Roast / Process / Variety) */}
          <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-2xl bg-cream-warm border border-beige">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-caramel shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-muted uppercase">Roast</p>
                <p className="text-xs sm:text-sm font-bold text-espresso truncate">
                  {formatRoast(product.roastLevel)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 border-x border-beige px-2">
              <Droplets className="w-4 h-4 text-caramel shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-muted uppercase">Process</p>
                <p className="text-xs sm:text-sm font-bold text-espresso truncate">
                  {product.processingMethod}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 pl-1">
              <Sprout className="w-4 h-4 text-caramel shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-muted uppercase">Variety</p>
                <p className="text-xs sm:text-sm font-bold text-espresso truncate">
                  {product.coffeeVariety}
                </p>
              </div>
            </div>
          </div>

          {/* Flavor Notes */}
          {product.flavorNotes?.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted mb-2">
                Flavor Notes
              </p>
              <div className="flex flex-wrap gap-2">
                {product.flavorNotes.map((note) => (
                  <span
                    key={note}
                    className="px-3 py-1 rounded-full bg-white border border-beige text-xs font-semibold text-espresso"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector — Matches Screen 4 */}
          <div>
            <p className="text-sm font-bold text-espresso mb-2">Size</p>
            <div className="flex flex-wrap gap-2.5">
              {(product.availableWeights?.length
                ? product.availableWeights
                : ['250g', '500g', '1kg']
              ).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`px-5 py-2.5 rounded-full text-sm font-semibold border transition ${
                    selectedSize === size
                      ? 'bg-espresso text-cream border-espresso shadow-soft'
                      : 'bg-cream-warm text-espresso border-beige hover:border-caramel'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Customize Dropdowns — Matches Screen 4 */}
          <div>
            <p className="text-sm font-bold text-espresso mb-2">Customize</p>
            {product.isDrink ? (
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-[11px] font-semibold text-muted block mb-1">Sugar</span>
                  <select
                    value={sugar}
                    onChange={(e) => setSugar(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-beige text-sm font-medium focus:outline-none focus:border-caramel"
                  >
                    <option value="No Sugar">No Sugar</option>
                    <option value="Less Sugar">Less Sugar</option>
                    <option value="Normal">Normal</option>
                    <option value="Extra Sweet">Extra Sweet</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-[11px] font-semibold text-muted block mb-1">Milk</span>
                  <select
                    value={milk}
                    onChange={(e) => setMilk(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-beige text-sm font-medium focus:outline-none focus:border-caramel"
                  >
                    <option value="With Milk">With Milk</option>
                    <option value="No Milk">Black (No Milk)</option>
                    <option value="Oat Milk">Oat Milk</option>
                  </select>
                </label>
              </div>
            ) : (
              <label className="block max-w-xs">
                <span className="text-[11px] font-semibold text-muted block mb-1">
                  Grind Preference
                </span>
                <select
                  value={grind}
                  onChange={(e) => setGrind(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-beige text-sm font-medium focus:outline-none focus:border-caramel"
                >
                  <option value="Whole Bean">Whole Bean</option>
                  <option value="Jebena / Fine">Jebena / Traditional Fine</option>
                  <option value="Espresso">Espresso Grind</option>
                  <option value="Pour Over / Medium">Pour Over / Medium</option>
                  <option value="French Press / Coarse">French Press / Coarse</option>
                </select>
              </label>
            )}
          </div>

          {/* Quantity + Add to Cart Bar — Matches Screen 4 */}
          <div className="flex items-center gap-3 pt-2">
            <div className="inline-flex items-center rounded-2xl bg-cream-warm border border-beige p-1">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white transition text-espresso"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center font-bold text-base text-espresso">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white transition text-espresso"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <Button
              size="lg"
              className="flex-1 rounded-2xl"
              disabled={outOfStock}
              loading={adding}
              onClick={handleAddToCart}
            >
              <ShoppingCart className="w-5 h-5" />
              {outOfStock ? 'Out of Stock' : `Add to Cart • ${formatETB(unitPrice * quantity)}`}
            </Button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6 border-t border-beige">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-3xl p-6 border border-beige shadow-soft space-y-4">
            <h2 className="font-serif text-xl font-bold text-espresso">Write a Review</h2>
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-muted mb-1.5">Your Rating</p>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1"
                    >
                      <Star
                        className={`w-6 h-6 transition ${
                          star <= reviewRating ? 'fill-gold text-gold' : 'text-beige'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="review-comment" className="text-xs font-semibold text-muted block mb-1">
                  Your Feedback
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  required
                  minLength={5}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share aroma, acidity, and brewing notes..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-cream border border-beige text-sm focus:outline-none focus:border-caramel"
                />
              </div>
              <Button type="submit" loading={submittingReview} className="w-full">
                Submit Review
              </Button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-espresso">
            Customer Reviews ({product.reviews?.length || 0})
          </h2>
          {product.reviews?.length > 0 ? (
            product.reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white rounded-2xl p-5 border border-beige shadow-soft space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-espresso text-gold-soft flex items-center justify-center font-bold text-xs">
                      {rev.user?.fullName?.[0]?.toUpperCase() || 'C'}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-espresso">
                        {rev.user?.fullName || 'Customer'}
                      </p>
                      <p className="text-[11px] text-muted">
                        {formatDate(rev.createdAt)}
                        {rev.isDemo ? ' • Demonstration review' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-gold text-gold" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-espresso/85 leading-relaxed">{rev.comment}</p>
              </div>
            ))
          ) : (
            <div className="bg-cream-warm rounded-2xl p-8 text-center border border-beige">
              <p className="text-sm text-muted">No reviews yet. Be the first to review this coffee!</p>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-serif text-2xl font-bold text-espresso">You Might Also Enjoy</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
