import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Truck,
  MapPin,
  Search,
  Package,
  Clock,
  ArrowRight,
  CreditCard,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  ORDER_STATUS_BADGE,
  ORDER_STATUS_STEPS,
  PAYMENT_STATUS_BADGE,
  formatDateTime,
  formatETB,
} from '../../utils/format';
import { Button } from '../../components/common/Button';
import { PageLoader } from '../../components/common/Loader';

export const TrackingPage = () => {
  const { orderNumber: paramOrderNumber } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [lookupInput, setLookupInput] = useState(paramOrderNumber || '');
  const [order, setOrder] = useState(location.state?.order || null);
  const [myOrders, setMyOrders] = useState([]);
  const [loading, setLoading] = useState(Boolean(paramOrderNumber));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;
    api
      .get('/orders')
      .then(({ data }) => setMyOrders(data.data || []))
      .catch(() => {});
  }, [isAuthenticated]);

  useEffect(() => {
    if (!paramOrderNumber) {
      setLoading(false);
      return;
    }
    setLookupInput(paramOrderNumber);
    if (!isAuthenticated) {
      setLoading(false);
      setError('Please sign in to track your order details securely.');
      return;
    }
    setLoading(true);
    setError('');
    api
      .get(`/orders/track/${encodeURIComponent(paramOrderNumber)}`)
      .then(({ data }) => setOrder(data.data))
      .catch((err) => {
        setOrder(null);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [paramOrderNumber, isAuthenticated]);

  const handleLookup = (e) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) return;
    navigate(`/tracking/${encodeURIComponent(cleaned)}`);
  };

  if (loading) return <PageLoader message="Fetching live order status..." />;

  const statusHistoryMap = new Map(
    (order?.statusHistory || []).map((entry) => [entry.status, entry])
  );
  const currentStepIndex = order
    ? ORDER_STATUS_STEPS.findIndex((s) => s.key === order.orderStatus)
    : -1;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16 space-y-8">
      {/* Lookup Bar */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-beige shadow-soft space-y-4">
        <div className="flex items-center gap-2.5">
          <Package className="w-5 h-5 text-caramel" />
          <h1 className="font-serif text-2xl font-bold text-espresso">Order Tracking</h1>
        </div>
        <form onSubmit={handleLookup} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Enter order number (e.g. BC-20261225)"
              className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-cream border border-beige text-sm uppercase focus:outline-none focus:border-caramel"
            />
          </div>
          <Button type="submit" size="md" className="rounded-2xl">
            Track
          </Button>
        </form>
        {!isAuthenticated && (
          <p className="text-xs text-muted">
            <Link to="/login" className="font-semibold text-caramel-dark underline">
              Sign in
            </Link>{' '}
            to view your personal order history and live delivery updates.
          </p>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 text-sm">
          {error}
        </div>
      )}

      {/* Active Tracked Order — Faithful to Screen 7 */}
      {order && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-beige shadow-card space-y-7 animate-fade-up">
          {/* Green Confirmation Header */}
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="font-serif text-3xl font-bold text-espresso">
              {order.orderStatus === 'CANCELLED'
                ? 'Order Cancelled'
                : order.orderStatus === 'DELIVERED'
                  ? 'Order Delivered!'
                  : location.state?.freshOrder
                    ? 'Order Confirmed!'
                    : 'Order Status'}
            </h2>
            <p className="text-sm text-muted">
              Your order <strong className="text-espresso">#{order.orderNumber}</strong>{' '}
              {order.orderStatus === 'DELIVERED' ? 'has been delivered.' : 'is on the way.'}
            </p>
            <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full ${
                  ORDER_STATUS_BADGE[order.orderStatus]?.className || 'bg-beige text-espresso'
                }`}
              >
                {ORDER_STATUS_BADGE[order.orderStatus]?.label || order.orderStatus}
              </span>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full inline-flex items-center gap-1 ${
                  PAYMENT_STATUS_BADGE[order.paymentStatus]?.className || 'bg-beige text-espresso'
                }`}
              >
                <CreditCard className="w-3 h-3" />
                Payment: {PAYMENT_STATUS_BADGE[order.paymentStatus]?.label || order.paymentStatus}
              </span>
            </div>
          </div>

          {/* 6-Step Vertical Timeline — Matches Screen 7 */}
          <div className="px-2 sm:px-6 space-y-0">
            {ORDER_STATUS_STEPS.map((step, idx) => {
              const historyEntry = statusHistoryMap.get(step.key);
              const completed =
                order.orderStatus !== 'CANCELLED' &&
                (idx <= currentStepIndex || Boolean(historyEntry));
              const isLast = idx === ORDER_STATUS_STEPS.length - 1;

              return (
                <div key={step.key} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center border-2 shrink-0 ${
                        completed
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-cream border-beige text-transparent'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                    {!isLast && (
                      <div
                        className={`w-0.5 flex-1 min-h-[34px] ${
                          idx < currentStepIndex ? 'bg-emerald-600' : 'bg-beige'
                        }`}
                      />
                    )}
                  </div>
                  <div className="pb-5 -mt-0.5">
                    <p
                      className={`text-sm font-bold ${
                        completed ? 'text-espresso' : 'text-muted'
                      }`}
                    >
                      {step.label}
                    </p>
                    <p className="text-xs text-muted mt-0.5">
                      {historyEntry ? formatDateTime(historyEntry.createdAt) : step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Estimated Delivery Card — Matches Screen 7 */}
          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-cream-warm border border-beige">
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-caramel-dark flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-muted">Estimated Delivery</p>
              <p className="text-sm font-bold text-espresso">
                {order.estimatedDelivery || '2–3 Business Days'}
              </p>
            </div>
          </div>

          {/* Address & Order Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-beige">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-caramel" /> Delivery Address
              </p>
              <p className="text-sm font-semibold text-espresso">{order.shippingName}</p>
              <p className="text-xs text-muted leading-relaxed">
                {order.shippingAddress}, {order.shippingCity}, {order.shippingRegion}
              </p>
              <p className="text-xs text-muted">{order.shippingPhone}</p>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-caramel" /> Order Info
              </p>
              <p className="text-xs text-muted">Placed: {formatDateTime(order.createdAt)}</p>
              <p className="text-xs text-muted">Method: {order.paymentMethod}</p>
              <p className="text-base font-extrabold text-espresso pt-1">
                Total: {formatETB(order.total)}
              </p>
            </div>
          </div>

          {/* Items Ordered */}
          <div className="border-t border-beige pt-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">
              Ordered Products ({order.items?.length || 0})
            </p>
            {order.items?.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <img
                  src={item.productImage || '/images/coffee-sidama.jpg'}
                  alt={item.productName}
                  className="w-12 h-12 rounded-xl object-cover bg-cream-warm"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-espresso truncate">{item.productName}</p>
                  <p className="text-xs text-muted">
                    {item.selectedSize} × {item.quantity} ({formatETB(item.unitPrice)} each)
                  </p>
                </div>
                <span className="text-sm font-bold text-espresso">{formatETB(item.subtotal)}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link to="/explore" className="flex-1">
              <Button variant="primary" size="lg" className="w-full rounded-2xl">
                Continue Shopping <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/profile?tab=orders" className="flex-1">
              <Button variant="outline" size="lg" className="w-full rounded-2xl">
                View All Orders
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Recent Orders Quick Selector */}
      {isAuthenticated && myOrders.length > 0 && !order && (
        <div className="space-y-3">
          <h2 className="font-serif text-xl font-bold text-espresso">Your Recent Orders</h2>
          {myOrders.map((ord) => (
            <Link
              key={ord.id}
              to={`/tracking/${ord.orderNumber}`}
              className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-beige hover:border-caramel shadow-soft transition"
            >
              <div>
                <p className="font-bold text-sm text-espresso">#{ord.orderNumber}</p>
                <p className="text-xs text-muted">{formatDateTime(ord.createdAt)}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-sm text-espresso">{formatETB(ord.total)}</p>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    ORDER_STATUS_BADGE[ord.orderStatus]?.className || 'bg-beige'
                  }`}
                >
                  {ORDER_STATUS_BADGE[ord.orderStatus]?.label || ord.orderStatus}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
