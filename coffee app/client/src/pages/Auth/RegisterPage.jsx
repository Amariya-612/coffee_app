import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { BrandLogo } from '../../components/common/BrandLogo';
import { Button } from '../../components/common/Button';

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Please enter a valid email address'),
    phone: z.string().optional(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const RegisterPage = () => {
  const { register: registerUser } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values) => {
    try {
      await registerUser({
        fullName: values.fullName,
        email: values.email,
        phone: values.phone || '',
        password: values.password,
      });
      toast.success('Welcome to Buna Coffee! Your account is ready.');
      navigate('/home', { replace: true });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-cream">
      <div className="hidden lg:flex relative bg-espresso text-cream flex-col justify-between p-12 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-55"
          style={{ backgroundImage: "url('/images/home-hero.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-espresso/85 via-espresso/50 to-espresso/95" />
        <div className="relative z-10">
          <BrandLogo variant="light" size="sm" showTagline />
        </div>
        <div className="relative z-10 max-w-md space-y-3">
          <h2 className="font-serif text-4xl font-bold leading-tight">
            Join Ethiopia’s Coffee Community.
          </h2>
          <p className="text-cream/80 text-sm leading-relaxed">
            Create an account to save your favorite roasts, track orders in real time, and enjoy
            15% off with code <strong>WELCOME15</strong>.
          </p>
        </div>
        <div className="relative z-10 h-[18px] ethiopian-border opacity-75" />
      </div>

      <div className="flex flex-col justify-center px-6 sm:px-12 py-10">
        <div className="max-w-md w-full mx-auto space-y-6">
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
            <h1 className="font-serif text-3xl font-bold text-espresso">Create Account</h1>
            <p className="text-sm text-muted mt-1">
              Sign up to start exploring Sidama, Yirgacheffe, and Jimma coffees.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-bold text-espresso mb-1">
                Full Name
              </label>
              <input
                id="reg-name"
                placeholder="Amariya Tesfaw"
                {...register('fullName')}
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-beige text-sm focus:outline-none focus:border-caramel"
              />
              {errors.fullName && (
                <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-bold text-espresso mb-1">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                placeholder="you@example.com"
                {...register('email')}
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-beige text-sm focus:outline-none focus:border-caramel"
              />
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-xs font-bold text-espresso mb-1">
                Phone Number (Optional)
              </label>
              <input
                id="reg-phone"
                placeholder="+251 9XX XXX XXX"
                {...register('phone')}
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-beige text-sm focus:outline-none focus:border-caramel"
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-xs font-bold text-espresso mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min. 8 characters"
                  {...register('password')}
                  className="w-full pl-4 pr-11 py-2.5 rounded-2xl bg-white border border-beige text-sm focus:outline-none focus:border-caramel"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-xs font-bold text-espresso mb-1">
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter your password"
                {...register('confirmPassword')}
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-beige text-sm focus:outline-none focus:border-caramel"
              />
              {errors.confirmPassword && (
                <p className="text-xs text-red-600 mt-1">{errors.confirmPassword.message}</p>
              )}
            </div>

            <Button type="submit" size="lg" loading={isSubmitting} className="w-full rounded-2xl">
              Create Account
            </Button>
          </form>

          <p className="text-center text-sm text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-espresso hover:text-caramel-dark underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
