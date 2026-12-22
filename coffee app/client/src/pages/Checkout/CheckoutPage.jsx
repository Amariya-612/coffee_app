import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ChevronLeft,
  MapPin,
  Lock,
  Banknote,
  Smartphone,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { ETHIOPIAN_REGIONS, formatETB } from '../../utils/format';
import { Button } from '../../components/common/Button';

const checkoutSchema = z.object({
  shippingName: z.string().min(2, 'Full name is required'),
  shippingEmail: z.string().email('Valid email is required'),
  shippingPhone: z.string().min(7, 'Phone number is required'),
  shippingRegion: z.string().min(2, 'Region is required'),
  shippingCity: z.string().min(2, 'City is required'),
  shippingAddress: z.string().min(3, 'Street address is required'),
  deliveryInstructions: z.string().optional(),
  saveAddress: z.boolean().optional(),
});

export const CheckoutPage = () => {
  const { user } = useAuth();
  const { cart, promoCode, refreshCart } = useCart();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [submitting, setSubmitting] = useState(false);

  // Sandbox payment modal state after order creation
  const [sandboxSession, setSandboxSession] = useState(null);
  const [verifyingSandbox, setVerifyingSandbox] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      shippingName: user?.fullName || '',
      shippingEmail: user?.email || '',
      shippingPhone: user?.phone || '',
      shippingRegion: 'Sidama',
      shippingCity: 'Hawassa',
      shippingAddress: '',
      deliveryInstructions: '',
      saveAddress: true,
    },
  });

  useEffect(() => {
    api
      .get('/users/addresses')
      .then(({ data }) => {
        const list = data.data || [];
        setAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) {
          setSelectedAddressId(def.id);
          setValue('shippingRegion', def.region);
          setValue('shippingCity', def.city);
          setValue('shippingAddress', def.streetAddress);
          setValue('deliveryInstructions', def.deliveryInstructions || '');
        }
      })
      .catch(() => {});
  }, [setValue]);

  const handleSelectAddress = (addr) => {
    setSelectedAddressId(addr.id);
    setValue('shippingRegion', addr.region);
    setValue('shippingCity', addr.city);
    setValue('shippingAddress', addr.streetAddress);
    setValue('deliveryInstructions', addr.deliveryInstructions || '');
  };

  if (cart.items.length === 0 && !sandboxSession) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-2xl font-bold text-espresso">Nothing to Checkout</h1>
        <p className="text-sm text-muted">Add coffee products to your cart before checking out.</p>
        <Link to="/explore">
          <Button>Explore Coffee</Button>
        </Link>
      </div>
    );
  }

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const { data: orderRes } = await api.post('/orders', {
        ...values,
        addressId: selectedAddressId || null,
        paymentMethod,
        promoCode: promoCode || '',
      });
      const order = orderRes.data;

      if (paymentMethod === 'COD') {
        await refreshCart();
        toast.success(`Order ${order.orderNumber} placed successfully!`);
        navigate(`/tracking/${order.orderNumber}`, { state: { order, freshOrder: true } });
        return;
      }

      // Initialize online payment (Chapa live or Sandbox test session)
      const { data: payRes } = await api.post('/payments/initialize', {
        orderId: order.id,
        provider: paymentMethod,
        returnUrl: `${window.location.origin}/tracking/${order.orderNumber}`,
      });

      if (payRes.data.checkoutUrl) {
        await refreshCart();
        window.location.href = payRes.data.checkoutUrl;
        return;
      }

      // Sandbox test payment confirmation flow
      await refreshCart();
      setSandboxSession({
        order,
        payment: payRes.data.payment,
        provider: payRes.data.provider,
        instructions: payRes.data.instructions,
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSandboxOutcome = async (outcome) => {
    if (!sandboxSession) return;
    setVerifyingSandbox(true);
    try {
      await api.post(`/payments/${sandboxSession.payment.id}/sandbox-verify`, { outcome });
      if (outcome === 'SUCCESS') {
        toast.success('Sandbox payment verified!');
      } else {
        toast.error('Sandbox payment marked as failed. You can still view the order.');
      }
      navigate(`/tracking/${sandboxSession.order.orderNumber}`, {
        state: { freshOrder: outcome === 'SUCCESS', paymentOutcome: outcome },
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setVerifyingSandbox(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-14 space-y-6">
      {/* Header — Matches Screen 6 */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => navigate('/cart')}
          aria-label="Back to cart"
          className="w-9 h-9 rounded-full bg-cream-warm border border-beige flex items-center justify-center hover:bg-beige transition"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-espresso">Checkout</h1>
          <p className="text-xs text-muted">Secure order placement • Prices verified server-side</p>
        </div>
      </div>

      {/* Sandbox Payment Verification Modal */}
      {sandboxSession && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-espresso/60 backdrop-blur-xs">
          <div className="bg-cream-light rounded-3xl border border-beige shadow-elevated max-w-md w-full p-6 space-y-5 animate-fade-up">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-serif text-xl font-bold text-espresso">
                  {sandboxSession.provider} Sandbox Mode
                </h2>
                <p className="text-xs text-muted">Order #{sandboxSession.order.orderNumber}</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1.5">
              <p className="font-bold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                Development Test Simulation
              </p>
              <p>{sandboxSession.instructions}</p>
              <p className="font-mono text-[11px] pt-1">
                Ref: {sandboxSession.payment.transactionReference}
              </p>
            </div>

            <div className="flex justify-between items-center text-base font-extrabold text-espresso px-1">
              <span>Amount Due</span>
              <span>{formatETB(sandboxSession.order.total)}</span>
            </div>

            <div className="flex flex-col gap-2.5">
              <Button
                size="lg"
                loading={verifyingSandbox}
                onClick={() => handleSandboxOutcome('SUCCESS')}
                className="w-full"
              >
                <CheckCircle2 className="w-4 h-4" />
                Simulate Successful Payment
              </Button>
              <Button
                variant="danger"
                size="md"
                loading={verifyingSandbox}
                onClick={() => handleSandboxOutcome('FAILED')}
                className="w-full"
              >
                Simulate Failed Payment
              </Button>
            </div>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"
      >
        <div className="lg:col-span-2 space-y-5">
          {/* Saved Addresses Selector */}
          {addresses.length > 0 && (
            <section className="bg-white rounded-3xl p-5 border border-beige shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-espresso flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-caramel" />
                  Saved Delivery Addresses
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedAddressId('')}
                  className="text-xs font-semibold text-caramel-dark hover:underline"
                >
                  Use New Address
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => {
                  const active = selectedAddressId === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => handleSelectAddress(addr)}
                      className={`text-left p-3.5 rounded-2xl border transition ${
                        active
                          ? 'bg-cream-warm border-gold ring-2 ring-gold/30'
                          : 'bg-cream border-beige hover:border-caramel'
                      }`}
                    >
                      <p className="text-xs font-bold text-espresso">
                        {addr.city}, {addr.region}{' '}
                        {addr.isDefault && (
                          <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded-full bg-espresso text-gold-soft">
                            Default
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted mt-0.5 line-clamp-2">{addr.streetAddress}</p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Customer & Delivery Details */}
          <section className="bg-white rounded-3xl p-5 sm:p-6 border border-beige shadow-soft space-y-4">
            <h2 className="font-serif text-xl font-bold text-espresso">
              Customer & Delivery Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-espresso mb-1">Full Name</label>
                <input
                  {...register('shippingName')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm focus:outline-none focus:border-caramel"
                />
                {errors.shippingName && (
                  <p className="text-xs text-red-600 mt-1">{errors.shippingName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-espresso mb-1">Email Address</label>
                <input
                  type="email"
                  {...register('shippingEmail')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm focus:outline-none focus:border-caramel"
                />
                {errors.shippingEmail && (
                  <p className="text-xs text-red-600 mt-1">{errors.shippingEmail.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-espresso mb-1">Phone Number</label>
                <input
                  {...register('shippingPhone')}
                  placeholder="+251 9XX XXX XXX"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm focus:outline-none focus:border-caramel"
                />
                {errors.shippingPhone && (
                  <p className="text-xs text-red-600 mt-1">{errors.shippingPhone.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-espresso mb-1">Region</label>
                <select
                  {...register('shippingRegion')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm focus:outline-none focus:border-caramel"
                >
                  {ETHIOPIAN_REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-espresso mb-1">City</label>
                <input
                  {...register('shippingCity')}
                  placeholder="Hawassa, Addis Ababa..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm focus:outline-none focus:border-caramel"
                />
                {errors.shippingCity && (
                  <p className="text-xs text-red-600 mt-1">{errors.shippingCity.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-espresso mb-1">
                  Delivery Address
                </label>
                <input
                  {...register('shippingAddress')}
                  placeholder="Sub-city, Kebele, street or landmark"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm focus:outline-none focus:border-caramel"
                />
                {errors.shippingAddress && (
                  <p className="text-xs text-red-600 mt-1">{errors.shippingAddress.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-espresso mb-1">
                Delivery Instructions (Optional)
              </label>
              <textarea
                rows={2}
                {...register('deliveryInstructions')}
                placeholder="Gate code, call on arrival, preferred time..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm focus:outline-none focus:border-caramel"
              />
            </div>

            {!selectedAddressId && (
              <label className="inline-flex items-center gap-2 text-xs font-medium text-espresso cursor-pointer">
                <input
                  type="checkbox"
                  {...register('saveAddress')}
                  className="rounded accent-espresso"
                />
                Save this address to my profile for faster checkout
              </label>
            )}
          </section>

          {/* Payment Method — Matches Screen 6 */}
          <section className="bg-white rounded-3xl p-5 sm:p-6 border border-beige shadow-soft space-y-3.5">
            <h2 className="font-serif text-xl font-bold text-espresso">Payment Method</h2>

            {[
              {
                id: 'COD',
                title: 'Cash on Delivery',
                subtitle: 'Pay in cash when you receive your coffee',
                icon: Banknote,
                badge: 'Available',
              },
              {
                id: 'TELEBIRR',
                title: 'Telebirr',
                subtitle: 'Pay with Telebirr mobile money (Sandbox mode in dev)',
                icon: Smartphone,
                badge: 'Sandbox',
              },
              {
                id: 'CHAPA',
                title: 'Chapa Online Checkout',
                subtitle: 'Cards, CBE Birr & local wallets (Sandbox mode in dev)',
                icon: CreditCard,
                badge: 'Configurable',
              },
            ].map(({ id, title, subtitle, icon: Icon, badge }) => {
              const active = paymentMethod === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPaymentMethod(id)}
                  className={`w-full flex items-center gap-3.5 p-4 rounded-2xl border text-left transition ${
                    active
                      ? 'bg-cream-warm border-gold ring-2 ring-gold/30 shadow-soft'
                      : 'bg-cream border-beige hover:border-caramel'
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      active ? 'bg-espresso text-gold-soft' : 'bg-white text-espresso border border-beige'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-espresso">{title}</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-beige text-espresso">
                        {badge}
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-0.5">{subtitle}</p>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      active ? 'border-espresso' : 'border-beige'
                    }`}
                  >
                    {active && <span className="w-2.5 h-2.5 rounded-full bg-espresso" />}
                  </span>
                </button>
              );
            })}

            <p className="text-[11px] text-muted pt-1 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              Card numbers and payment secrets are never stored in this application.
            </p>
          </section>
        </div>

        {/* Order Summary Column */}
        <aside className="bg-white rounded-3xl p-5 sm:p-6 border border-beige shadow-card space-y-4 lg:sticky lg:top-24">
          <h2 className="font-serif text-xl font-bold text-espresso">Order Summary</h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {cart.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-12 h-12 rounded-xl object-cover bg-cream-warm shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-espresso truncate">{item.product.name}</p>
                  <p className="text-[11px] text-muted">
                    {item.selectedSize} × {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-bold text-espresso shrink-0">
                  {formatETB(item.subtotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-beige pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-espresso/85">
              <span>Subtotal</span>
              <span>{formatETB(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between text-espresso/85">
              <span>Delivery Fee</span>
              <span>{cart.deliveryFee === 0 ? 'Free' : formatETB(cart.deliveryFee)}</span>
            </div>
            {cart.discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Discount ({cart.promoCode})</span>
                <span>-{formatETB(cart.discount)}</span>
              </div>
            )}
            <div className="flex justify-between items-center text-lg font-extrabold text-espresso border-t border-beige pt-3">
              <span>Total</span>
              <span>{formatETB(cart.total)}</span>
            </div>
          </div>

          <Button type="submit" size="lg" loading={submitting} className="w-full rounded-2xl">
            <Lock className="w-4 h-4" />
            Place Order →
          </Button>
        </aside>
      </form>
    </div>
  );
};
