import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { BrandLogo } from '../../components/common/BrandLogo';
import { Button } from '../../components/common/Button';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const LoginPage = () => {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const from = location.state?.from || '/home';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values) => {
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.fullName.split(' ')[0]}!`);
      navigate(user.role === 'ADMIN' && from === '/home' ? '/admin' : from, { replace: true });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-cream">
      {/* Left atmospheric panel */}
      <div className="hidden lg:flex relative bg-espresso text-cream flex-col justify-between p-12 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-55"
          style={{ backgroundImage: "url('/images/splash-hero.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-espresso/80 via-espresso/50 to-espresso/90" />
        <div className="relative z-10">
          <BrandLogo variant="light" size="sm" showTagline />
        </div>
        <div className="relative z-10 max-w-md space-y-3">
          <h2 className="font-serif text-4xl font-bold leading-tight">
            Fresh Ethiopian Highland Coffee, Delivered.
          </h2>
          <p className="text-cream/80 text-sm leading-relaxed">
            Sign in to access your saved cart, wishlist, delivery addresses, and live order tracking.
          </p>
        </div>
        <div className="relative z-10 h-[18px] ethiopian-border opacity-75" />
      </div>

      {/* Right form panel */}
      <div className="flex flex-col justify-center px-6 sm:px-12 py-12">
        <div className="max-w-md w-full mx-auto space-y-7">
          <Link
            to="/splash"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-espresso transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Welcome
          </Link>

          <div className="lg:hidden">
            <BrandLogo size="sm" showTagline />
          </div>

          <div>
            <h1 className="font-serif text-3xl font-bold text-espresso">Sign In</h1>
            <p className="text-sm text-muted mt-1">
              Enter your email and password to continue to Buna Coffee.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-bold text-espresso mb-1.5">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="amariya@bunacoffee.et"
                {...register('email')}
                className="w-full px-4 py-3 rounded-2xl bg-white border border-beige text-sm focus:outline-none focus:border-caramel"
              />
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-bold text-espresso mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register('password')}
                  className="w-full pl-4 pr-11 py-3 rounded-2xl bg-white border border-beige text-sm focus:outline-none focus:border-caramel"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-espresso"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" size="lg" loading={isSubmitting} className="w-full rounded-2xl">
              Sign In
            </Button>
          </form>

          <p className="text-center text-sm text-muted">
            Don’t have an account?{' '}
            <Link to="/register" className="font-bold text-espresso hover:text-caramel-dark underline">
              Create Account
            </Link>
          </p>

          <div className="p-4 rounded-2xl bg-cream-warm border border-beige text-xs text-muted space-y-1">
            <p className="font-bold text-espresso">Seeded Demo Accounts (Development):</p>
            <p>Customer: amariya@bunacoffee.et / Coffee@2026!</p>
            <p>Admin: admin@bunacoffee.et / Admin@Buna2026!</p>
          </div>
        </div>
      </div>
    </div>
  );
};
