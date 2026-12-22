import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, MapPin, Truck } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';

export const SplashPage = () => {
  return (
    <div className="min-h-screen relative overflow-hidden bg-espresso text-cream flex flex-col justify-between">
      {/* Full-bleed atmospheric coffee background */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-105"
        style={{ backgroundImage: "url('/images/splash-hero.jpg')" }}
        aria-hidden="true"
      />
      {/* Warm espresso gradient overlay for contrast & readability */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-espresso/85 via-espresso/45 to-espresso/95"
        aria-hidden="true"
      />

      {/* Top Desktop Nav Hint */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 pt-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-soft/90">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Ethiopia’s Heritage Coffee</span>
        </div>
        <Link
          to="/home"
          className="text-xs sm:text-sm font-semibold text-cream/85 hover:text-gold-soft transition px-3 py-1.5 rounded-full bg-espresso/40 border border-cream/20 backdrop-blur-xs"
        >
          Skip to Store →
        </Link>
      </div>

      {/* Main Centered Hero Content */}
      <div className="relative z-10 max-w-xl mx-auto px-6 py-10 flex flex-col items-center text-center animate-fade-up">
        <BrandLogo variant="light" size="lg" />

        <p className="font-serif italic text-lg sm:text-2xl text-cream/95 mt-4 leading-snug">
          Experience the Taste of Ethiopian Coffee.
        </p>
        <p className="text-sm sm:text-base text-cream/75 mt-3 max-w-md leading-relaxed">
          Freshly roasted single-origin beans harvested in Sidama, Yirgacheffe, and Jimma — brought
          straight from the cradle of coffee to your cup.
        </p>

        {/* Subtle highlight badges on tablet/desktop */}
        <div className="hidden sm:flex items-center justify-center gap-5 mt-7 text-xs text-gold-soft/95">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            Single-Origin Regions
          </span>
          <span className="w-1 h-1 rounded-full bg-gold/60" />
          <span className="inline-flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5" />
            Fast Local Delivery
          </span>
        </div>

        {/* Action Buttons — Faithful to Screen 1 of the reference */}
        <div className="w-full max-w-sm mt-10 space-y-3">
          <Link
            to="/home"
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-gold-soft text-espresso font-bold text-base shadow-elevated hover:bg-gold transition active:scale-[0.99]"
          >
            <span>Get Started</span>
            <ArrowRight className="w-5 h-5" />
          </Link>

          <Link
            to="/login"
            className="w-full flex items-center justify-center py-3.5 rounded-2xl border border-cream/55 bg-espresso/35 backdrop-blur-xs text-cream font-semibold text-base hover:bg-cream/15 transition"
          >
            Sign In
          </Link>

          <div className="pt-1 flex flex-col items-center gap-1 text-sm">
            <span className="text-cream/60 text-xs">or</span>
            <Link
              to="/register"
              className="font-semibold text-cream hover:text-gold-soft underline underline-offset-4 transition"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Ethiopian Geometric Pattern Border */}
      <div className="relative z-10 w-full">
        <p className="text-center text-[11px] tracking-[0.18em] uppercase text-cream/50 mb-3 px-4">
          Born in Ethiopia • Loved Everywhere
        </p>
        <div className="h-[18px] ethiopian-border opacity-85" />
      </div>
    </div>
  );
};
