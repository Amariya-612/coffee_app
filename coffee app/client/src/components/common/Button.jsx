import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-espresso text-cream hover:bg-coffee active:scale-[0.99] shadow-soft',
  gold: 'bg-gold-soft text-espresso hover:bg-gold font-semibold shadow-soft active:scale-[0.99]',
  caramel: 'bg-caramel text-white hover:bg-caramel-dark shadow-soft active:scale-[0.99]',
  outline:
    'border border-espresso/25 text-espresso bg-transparent hover:bg-beige/60 active:scale-[0.99]',
  outlineLight:
    'border border-cream/60 text-cream bg-espresso/20 backdrop-blur-sm hover:bg-cream/15',
  ghost: 'text-espresso hover:bg-beige/70',
  danger: 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs rounded-xl gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-xl2 gap-2',
  lg: 'px-7 py-3.5 text-base rounded-2xl gap-2.5',
};

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...rest
}) => (
  <button
    type={type}
    disabled={disabled || loading}
    className={`inline-flex items-center justify-center font-semibold transition duration-200 disabled:opacity-55 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
    {...rest}
  >
    {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
    {children}
  </button>
);
