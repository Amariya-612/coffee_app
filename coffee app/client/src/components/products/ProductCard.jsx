import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { formatETB } from '../../utils/format';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export const ProductCard = ({ product, layout = 'grid' }) => {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const saved = isWishlisted(product.id);
  const outOfStock = product.stock < 1;

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await addToCart(product, 1, product.weight || (product.isDrink ? 'Medium' : '250g'));
  };

  const handleToggleHeart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product);
  };

  if (layout === 'list') {
    return (
      <Link
        to={`/products/${product.id}`}
        className="group bg-white rounded-3xl p-3 sm:p-4 shadow-soft hover:shadow-card border border-beige/70 transition flex gap-4 items-center"
      >
        <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden bg-cream-warm shrink-0">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
          {outOfStock && (
            <span className="absolute inset-x-1.5 bottom-1.5 text-[10px] font-bold bg-espresso/85 text-cream text-center py-0.5 rounded-full">
              Out of Stock
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-caramel">
                {product.region?.name || 'Ethiopia'}
              </p>
              <h3 className="font-serif text-lg font-bold text-espresso group-hover:text-caramel-dark transition truncate">
                {product.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={handleToggleHeart}
              aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
              className="p-2 rounded-full bg-cream hover:bg-beige transition shrink-0"
            >
              <Heart
                className={`w-4 h-4 ${saved ? 'fill-red-500 text-red-500' : 'text-espresso/60'}`}
              />
            </button>
          </div>
          <p className="text-xs sm:text-sm text-muted line-clamp-2 mt-1">{product.description}</p>
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-bold text-base text-espresso">{formatETB(product.price)}</span>
              <span className="inline-flex items-center gap-1 text-xs text-muted">
                <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                <strong className="text-espresso">{Number(product.avgRating || 4.8).toFixed(1)}</strong>
                <span>({product.reviewCount || product.salesCount || 12})</span>
              </span>
            </div>
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleQuickAdd}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-espresso text-cream text-xs font-semibold hover:bg-coffee transition disabled:opacity-40"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Add to Cart</span>
            </button>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/products/${product.id}`}
      className="group bg-white rounded-3xl p-2.5 sm:p-3 shadow-soft hover:shadow-card border border-beige/70 transition flex flex-col h-full"
    >
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-cream-warm mb-3">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
        <button
          type="button"
          onClick={handleToggleHeart}
          aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs shadow-sm flex items-center justify-center hover:scale-105 transition"
        >
          <Heart
            className={`w-4 h-4 ${saved ? 'fill-red-500 text-red-500' : 'text-espresso/75'}`}
          />
        </button>
        {product.region?.name && (
          <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-espresso/80 backdrop-blur-xs text-cream text-[10px] font-semibold tracking-wide">
            {product.region.name}
          </span>
        )}
        {outOfStock && (
          <div className="absolute inset-0 bg-espresso/45 flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-espresso text-cream text-xs font-semibold">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="px-1 flex-1 flex flex-col">
        <h3 className="font-serif font-bold text-sm sm:text-base text-espresso leading-snug group-hover:text-caramel-dark transition line-clamp-1">
          {product.name}
        </h3>
        <div className="flex items-center justify-between gap-2 mt-1.5 mb-2">
          <span className="font-extrabold text-sm sm:text-base text-espresso">
            {formatETB(product.price)}
          </span>
          {product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price) && (
            <span className="text-[11px] text-muted line-through">
              {formatETB(product.compareAtPrice)}
            </span>
          )}
        </div>
        <div className="mt-auto flex items-center justify-between pt-1">
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <Star className="w-3.5 h-3.5 fill-gold text-gold" />
            <span className="font-semibold text-espresso">
              {Number(product.avgRating || 4.8).toFixed(1)}
            </span>
            <span className="text-[11px]">({product.salesCount || product.reviewCount || 0})</span>
          </span>
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleQuickAdd}
            aria-label={`Add ${product.name} to cart`}
            className="w-9 h-9 rounded-full bg-espresso text-cream flex items-center justify-center hover:bg-caramel transition shadow-sm disabled:opacity-40"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Link>
  );
};
