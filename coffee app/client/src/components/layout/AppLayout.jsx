import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  LayoutDashboard,
  MapPin,
  Instagram,
  Facebook,
  Mail,
  Phone,
  Package,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export const AppLayout = ({ hideFooter = false }) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { cart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleHeaderSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/explore?search=${encodeURIComponent(q)}` : '/explore');
    setMenuOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition px-3 py-1.5 rounded-full ${
      isActive ? 'bg-espresso text-cream' : 'text-espresso/80 hover:text-espresso hover:bg-beige/70'
    }`;

  const mobileNavClass = ({ isActive }) =>
    `flex flex-col items-center justify-center gap-0.5 py-2 flex-1 text-[11px] font-semibold transition relative ${
      isActive ? 'text-gold-soft' : 'text-cream/65 hover:text-cream'
    }`;

  const isCartPage = location.pathname.startsWith('/cart');

  return (
    <div className="min-h-screen flex flex-col bg-cream text-espresso">
      {/* Top Header */}
      <header className="sticky top-0 z-50 bg-cream/95 backdrop-blur-md border-b border-beige">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
          {/* Left: Mobile Menu + Logo */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-xl text-espresso hover:bg-beige/70 transition"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/home" className="shrink-0">
              <BrandLogo size="sm" />
            </Link>
          </div>

          {/* Center: Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            <NavLink to="/home" className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/explore" className={navLinkClass}>
              Explore Coffee
            </NavLink>
            <NavLink to="/tracking" className={navLinkClass}>
              Track Order
            </NavLink>
            <NavLink to="/splash" className={navLinkClass}>
              Our Story
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            )}
          </nav>

          {/* Right: Search (desktop) + Account + Cart */}
          <div className="flex items-center gap-2 sm:gap-3">
            <form onSubmit={handleHeaderSearch} className="hidden md:flex items-center relative">
              <Search className="w-4 h-4 text-muted absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search coffee..."
                className="w-44 xl:w-60 pl-9 pr-3 py-2 text-sm rounded-full bg-cream-warm border border-beige focus:border-caramel focus:bg-white focus:outline-none transition"
              />
            </form>

            <Link
              to={isAuthenticated ? '/profile' : '/login'}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold text-espresso hover:bg-beige/70 transition"
              aria-label={isAuthenticated ? 'User profile' : 'Sign in'}
            >
              <div className="w-8 h-8 rounded-full bg-espresso text-gold-soft flex items-center justify-center text-xs font-bold">
                {user?.fullName ? user.fullName[0].toUpperCase() : <User className="w-4 h-4" />}
              </div>
              <span className="hidden xl:inline max-w-[100px] truncate">
                {isAuthenticated ? user.fullName.split(' ')[0] : 'Sign In'}
              </span>
            </Link>

            <Link
              to="/cart"
              className="relative p-2.5 rounded-full bg-cream-warm hover:bg-beige border border-beige/80 transition text-espresso"
              aria-label={`Shopping cart with ${cart.itemCount} items`}
            >
              <ShoppingCart className="w-5 h-5" />
              {cart.itemCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                  {cart.itemCount > 99 ? '99+' : cart.itemCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Slide-out Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div
            className="absolute inset-0 bg-espresso/55 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-72 max-w-[85vw] bg-cream shadow-elevated flex flex-col p-5 animate-fade-up">
            <div className="flex items-center justify-between mb-6">
              <BrandLogo size="sm" showTagline />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="p-2 rounded-full hover:bg-beige transition"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleHeaderSearch} className="relative mb-5">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Ethiopian coffee..."
                className="w-full pl-9 pr-3 py-2.5 text-sm rounded-2xl bg-white border border-beige focus:border-caramel focus:outline-none"
              />
            </form>

            <nav className="flex flex-col gap-1.5 flex-1">
              {[
                { to: '/home', label: 'Home', icon: Home },
                { to: '/explore', label: 'Explore Coffee', icon: Search },
                { to: '/cart', label: `Your Cart (${cart.itemCount})`, icon: ShoppingCart },
                { to: '/tracking', label: 'Track Order', icon: Package },
                { to: '/profile', label: 'My Profile', icon: User },
                ...(isAdmin ? [{ to: '/admin', label: 'Admin Dashboard', icon: LayoutDashboard }] : []),
              ].map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl font-semibold text-sm text-espresso hover:bg-beige/70 transition"
                >
                  <Icon className="w-4 h-4 text-caramel" />
                  {label}
                </Link>
              ))}
            </nav>

            <div className="pt-4 border-t border-beige">
              {!isAuthenticated ? (
                <div className="flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-xl2 bg-espresso text-cream text-sm font-semibold"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-xl2 border border-espresso/25 text-espresso text-sm font-semibold"
                  >
                    Join
                  </Link>
                </div>
              ) : (
                <p className="text-xs text-muted">
                  Signed in as <strong className="text-espresso">{user.fullName}</strong>
                </p>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className={`flex-1 ${isCartPage ? 'pb-4' : 'pb-20 md:pb-0'}`}>
        <Outlet />
      </main>

      {/* Desktop Footer */}
      {!hideFooter && (
        <footer className="hidden md:block bg-espresso text-cream mt-16">
          <div className="h-[18px] ethiopian-border opacity-75" />
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-1">
              <BrandLogo variant="light" size="sm" showTagline />
              <p className="text-sm text-cream/70 mt-4 leading-relaxed">
                Born in Ethiopia, loved everywhere. Carefully sourced highland coffee from Sidama,
                Yirgacheffe, and Jimma.
              </p>
              <div className="flex items-center gap-3 mt-5">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full bg-cream/10 hover:bg-gold hover:text-espresso flex items-center justify-center transition"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-full bg-cream/10 hover:bg-gold hover:text-espresso flex items-center justify-center transition"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href="mailto:hello@bunacoffee.et"
                  aria-label="Email"
                  className="w-9 h-9 rounded-full bg-cream/10 hover:bg-gold hover:text-espresso flex items-center justify-center transition"
                >
                  <Mail className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-serif font-bold text-gold-soft mb-4">Explore</h4>
              <ul className="space-y-2.5 text-sm text-cream/75">
                <li>
                  <Link to="/explore" className="hover:text-gold-soft transition">
                    All Coffees
                  </Link>
                </li>
                <li>
                  <Link to="/explore?region=sidama" className="hover:text-gold-soft transition">
                    Sidama Harvest
                  </Link>
                </li>
                <li>
                  <Link to="/explore?region=yirgacheffe" className="hover:text-gold-soft transition">
                    Yirgacheffe Reserve
                  </Link>
                </li>
                <li>
                  <Link to="/explore?region=jimma" className="hover:text-gold-soft transition">
                    Jimma Forest Coffee
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-serif font-bold text-gold-soft mb-4">Customer Care</h4>
              <ul className="space-y-2.5 text-sm text-cream/75">
                <li>
                  <Link to="/tracking" className="hover:text-gold-soft transition">
                    Track Your Order
                  </Link>
                </li>
                <li>
                  <Link to="/profile" className="hover:text-gold-soft transition">
                    My Account & Wishlist
                  </Link>
                </li>
                <li>
                  <Link to="/cart" className="hover:text-gold-soft transition">
                    Shopping Cart
                  </Link>
                </li>
                <li>
                  <Link to="/splash" className="hover:text-gold-soft transition">
                    About Buna Coffee
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-serif font-bold text-gold-soft mb-4">Roastery Contact</h4>
              <ul className="space-y-2.5 text-sm text-cream/75">
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                  <span>Hawassa & Addis Ababa, Ethiopia (Demo Storefront)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gold shrink-0" />
                  <span>+251 911 000 001</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gold shrink-0" />
                  <span>hello@bunacoffee.et</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-cream/10 py-4 text-center text-xs text-cream/55 px-4">
            © {new Date().getFullYear()} Buna Coffee • Authentic Ethiopian Coffee • Demo E-Commerce Application
          </div>
        </footer>
      )}

      {/* Mobile Bottom Navigation Bar — Matches Screens 2 & 8 of the Canva Reference */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-espresso text-cream border-t border-gold/20 rounded-t-3xl shadow-elevated px-2 pb-1"
        aria-label="Mobile bottom navigation"
      >
        <div className="flex items-center justify-around">
          <NavLink to="/home" className={mobileNavClass}>
            <Home className="w-5 h-5" />
            <span>Home</span>
          </NavLink>
          <NavLink to="/explore" className={mobileNavClass}>
            <Search className="w-5 h-5" />
            <span>Explore</span>
          </NavLink>
          <NavLink to="/cart" className={mobileNavClass}>
            <div className="relative">
              <ShoppingCart className="w-5 h-5" />
              {cart.itemCount > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center">
                  {cart.itemCount}
                </span>
              )}
            </div>
            <span>Cart</span>
          </NavLink>
          <NavLink to={isAuthenticated ? '/profile' : '/login'} className={mobileNavClass}>
            <User className="w-5 h-5" />
            <span>Profile</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
};
