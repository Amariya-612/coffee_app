import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  ArrowRight,
  Tag,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatETB } from '../../utils/format';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export const CartPage = () => {
  const { cart, promoCode, updateQuantity, removeItem, clearCart, applyPromo } = useCart();
  const navigate = useNavigate();

  const [promoInput, setPromoInput] = useState(promoCode || '');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    applyPromo(promoInput);
  };

  if (cart.items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-20 h-20 rounded-full bg-cream-warm border border-beige flex items-center justify-center mx-auto">
          <ShoppingBag className="w-9 h-9 text-caramel" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-espresso">Your Cart is Empty</h1>
        <p className="text-sm sm:text-base text-muted max-w-sm mx-auto">
          Explore freshly roasted Ethiopian coffees from Sidama, Yirgacheffe, and Jimma to start
          your order.
        </p>
        <Link to="/explore" className="inline-block">
          <Button size="lg">
            Explore Coffee <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    );
  }

  const remainingForFreeDelivery = Math.max(
    0,
    (cart.freeDeliveryThreshold || 1500) - cart.subtotal
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-12 space-y-6">
      {/* Header — Matches Screen 5 */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="w-9 h-9 rounded-full bg-cream-warm border border-beige flex items-center justify-center hover:bg-beige transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-espresso">Your Cart</h1>
            <p className="text-xs text-muted">
              {cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'} selected
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setConfirmClearOpen(true)}
          aria-label="Clear cart"
          className="p-2.5 rounded-full text-muted hover:text-red-700 hover:bg-red-50 transition"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      {/* Free Delivery Progress Hint */}
      <div className="p-3.5 rounded-2xl bg-cream-warm border border-beige text-xs sm:text-sm text-espresso">
        {remainingForFreeDelivery > 0 ? (
          <span>
            Add <strong>{formatETB(remainingForFreeDelivery)}</strong> more to unlock{' '}
            <strong className="text-caramel-dark">Free Delivery</strong>!
          </span>
        ) : (
          <span className="font-semibold text-emerald-800">
            🎉 You’ve unlocked Free Delivery on this order!
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-3.5">
          {cart.items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl p-3.5 sm:p-4 border border-beige shadow-soft flex gap-3.5 sm:gap-4 items-center"
            >
              <Link
                to={`/products/${item.product.id}`}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-cream-warm shrink-0"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-full h-full object-cover"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      to={`/products/${item.product.id}`}
                      className="font-serif font-bold text-base sm:text-lg text-espresso hover:text-caramel-dark transition truncate block"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-xs text-muted">
                      {item.selectedSize}
                      {item.customization?.grind ? ` • ${item.customization.grind}` : ''}
                      {item.customization?.sugar ? ` • ${item.customization.sugar}` : ''}
                      {item.customization?.milk ? ` • ${item.customization.milk}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.product.name}`}
                    className="p-1.5 rounded-full text-muted hover:text-red-700 hover:bg-red-50 transition shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 mt-3">
                  <div>
                    <p className="font-extrabold text-sm sm:text-base text-espresso">
                      {formatETB(item.subtotal)}
                    </p>
                    {item.quantity > 1 && (
                      <p className="text-[11px] text-muted">{formatETB(item.unitPrice)} each</p>
                    )}
                  </div>

                  <div className="inline-flex items-center rounded-xl bg-cream-warm border border-beige">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="w-8 h-8 flex items-center justify-center text-espresso hover:bg-white rounded-l-xl transition"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-espresso">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="w-8 h-8 flex items-center justify-center text-espresso hover:bg-white rounded-r-xl transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card — Matches Screen 5 */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-beige shadow-card space-y-5 lg:sticky lg:top-24">
          <h2 className="font-serif text-xl font-bold text-espresso">Order Summary</h2>

          {/* Promo Code */}
          <form onSubmit={handlePromoSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (BUNA10)"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-cream border border-beige text-sm uppercase focus:outline-none focus:border-caramel"
              />
            </div>
            <Button type="submit" variant="outline" size="sm" className="rounded-xl px-4">
              Apply
            </Button>
          </form>

          {/* Breakdown */}
          <div className="space-y-2.5 text-sm border-t border-beige pt-4">
            <div className="flex justify-between text-espresso/85">
              <span>Subtotal</span>
              <span className="font-semibold">{formatETB(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between text-espresso/85">
              <span>Delivery Fee</span>
              <span className="font-semibold">
                {cart.deliveryFee === 0 ? (
                  <span className="text-emerald-700">Free</span>
                ) : (
                  formatETB(cart.deliveryFee)
                )}
              </span>
            </div>
            <div className="flex justify-between text-espresso/85">
              <span>
                Discount {cart.promoCode ? <em className="text-caramel-dark">({cart.promoCode})</em> : ''}
              </span>
              <span className={`font-semibold ${cart.discount > 0 ? 'text-emerald-700' : ''}`}>
                -{formatETB(cart.discount)}
              </span>
            </div>
            <div className="flex justify-between items-center text-base sm:text-lg font-extrabold text-espresso border-t border-beige pt-3">
              <span>Total</span>
              <span>{formatETB(cart.total)}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
            <Button
              size="lg"
              className="w-full rounded-2xl"
              onClick={() => navigate('/checkout')}
            >
              Checkout <ArrowRight className="w-4 h-4" />
            </Button>
            <Link to="/explore" className="w-full">
              <Button variant="outline" size="md" className="w-full rounded-2xl">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear your cart?"
        description="This will remove all selected coffee items from your shopping cart."
        confirmLabel="Clear Cart"
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={async () => {
          await clearCart();
          setConfirmClearOpen(false);
        }}
      />
    </div>
  );
};
