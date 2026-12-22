export const formatETB = (amount) => {
  const num = Number(amount || 0);
  return `ETB ${num.toLocaleString('en-US', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};

export const formatDate = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatDateTime = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  return `${date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })} • ${date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })}`;
};

export const formatRoast = (roast) => {
  if (!roast) return 'Medium';
  const map = {
    LIGHT: 'Light',
    MEDIUM: 'Medium',
    MEDIUM_DARK: 'Med-Dark',
    DARK: 'Dark',
  };
  return map[roast] || roast;
};

export const ORDER_STATUS_STEPS = [
  { key: 'ORDER_PLACED', label: 'Order Placed', desc: 'Your order has been received' },
  { key: 'CONFIRMED', label: 'Confirmed', desc: 'Order verified by Buna Coffee' },
  { key: 'PROCESSING', label: 'Processing', desc: 'Freshly roasted & packed' },
  { key: 'SHIPPED', label: 'Shipped', desc: 'Dispatched from roastery' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', desc: 'Courier is on the way' },
  { key: 'DELIVERED', label: 'Delivered', desc: 'Enjoy your Ethiopian coffee!' },
];

export const ORDER_STATUS_BADGE = {
  ORDER_PLACED: { label: 'Order Placed', className: 'bg-beige text-espresso' },
  CONFIRMED: { label: 'Confirmed', className: 'bg-amber-100 text-amber-900' },
  PROCESSING: { label: 'Processing', className: 'bg-orange-100 text-orange-900' },
  SHIPPED: { label: 'Shipped', className: 'bg-sky-100 text-sky-900' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', className: 'bg-indigo-100 text-indigo-900' },
  DELIVERED: { label: 'Delivered', className: 'bg-emerald-100 text-emerald-900' },
  CANCELLED: { label: 'Cancelled', className: 'bg-red-100 text-red-800' },
};

export const PAYMENT_STATUS_BADGE = {
  PENDING: { label: 'Pending', className: 'bg-amber-100 text-amber-900' },
  PAID: { label: 'Paid', className: 'bg-emerald-100 text-emerald-900' },
  FAILED: { label: 'Failed', className: 'bg-red-100 text-red-800' },
  REFUNDED: { label: 'Refunded', className: 'bg-slate-200 text-slate-800' },
};

export const SIZE_MULTIPLIERS = {
  '250g': 1,
  '500g': 1.85,
  '1kg': 3.5,
  Small: 0.85,
  Medium: 1,
  Large: 1.25,
};

export const getDisplayUnitPrice = (basePrice, selectedSize = '250g') => {
  const mult = SIZE_MULTIPLIERS[selectedSize] ?? 1;
  return Math.round(Number(basePrice || 0) * mult * 100) / 100;
};

export const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning!';
  if (h < 18) return 'Good afternoon!';
  return 'Good evening!';
};

export const ETHIOPIAN_REGIONS = [
  'Addis Ababa',
  'Sidama',
  'Oromia',
  'Amhara',
  'Tigray',
  'South Ethiopia',
  'Central Ethiopia',
  'Harari',
  'Dire Dawa',
  'Somali',
  'Benishangul-Gumuz',
  'Gambela',
  'Afar',
  'South West Ethiopia',
];
