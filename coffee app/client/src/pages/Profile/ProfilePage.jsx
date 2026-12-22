import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  User,
  Package,
  MapPin,
  Heart,
  Settings,
  Lock,
  HelpCircle,
  Info,
  LogOut,
  ChevronRight,
  Trash2,
  Plus,
  LayoutDashboard,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import {
  ETHIOPIAN_REGIONS,
  ORDER_STATUS_BADGE,
  formatDateTime,
  formatETB,
} from '../../utils/format';
import { Button } from '../../components/common/Button';
import { ProductCard } from '../../components/products/ProductCard';

export const ProfilePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';

  const { user, isAdmin, logout, setUser } = useAuth();
  const { items: wishlistItems } = useWishlist();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    region: 'Sidama',
    city: 'Hawassa',
    streetAddress: '',
    deliveryInstructions: '',
    isDefault: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setProfileForm({ fullName: user?.fullName || '', phone: user?.phone || '' });
  }, [user]);

  useEffect(() => {
    if (activeTab === 'orders' || activeTab === 'overview') {
      api
        .get('/orders')
        .then(({ data }) => setOrders(data.data || []))
        .catch(() => {});
    }
    if (activeTab === 'addresses' || activeTab === 'overview') {
      api
        .get('/users/addresses')
        .then(({ data }) => setAddresses(data.data || []))
        .catch(() => {});
    }
  }, [activeTab]);

  const setTab = (tab) => {
    setSearchParams(tab === 'overview' ? {} : { tab });
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', profileForm);
      setUser(data.data);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/auth/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/users/addresses', newAddress);
      setAddresses((prev) =>
        newAddress.isDefault
          ? [data.data, ...prev.map((a) => ({ ...a, isDefault: false }))]
          : [...prev, data.data]
      );
      setNewAddress({
        label: 'Home',
        region: 'Sidama',
        city: 'Hawassa',
        streetAddress: '',
        deliveryInstructions: '',
        isDefault: false,
      });
      toast.success('Address saved');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/users/addresses/${id}`);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      toast.info('Address deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out successfully');
    navigate('/splash');
  };

  const menuItems = [
    { id: 'orders', label: 'My Orders', icon: Package, count: orders.length },
    { id: 'addresses', label: 'Saved Addresses', icon: MapPin, count: addresses.length },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, count: wishlistItems.length },
    { id: 'settings', label: 'Settings & Profile', icon: Settings },
    { id: 'password', label: 'Change Password', icon: Lock },
    { id: 'help', label: 'Help & Support', icon: HelpCircle },
    { id: 'about', label: 'About Buna Coffee', icon: Info },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14 space-y-6">
      {/* Top User Identity Card — Matches Screen 8 */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-beige shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-espresso text-gold-soft flex items-center justify-center font-serif text-2xl font-bold shrink-0 shadow-sm">
            {user?.fullName?.[0]?.toUpperCase() || <User className="w-7 h-7" />}
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-espresso">{user?.fullName}</h1>
            <p className="text-sm text-muted">{user?.email}</p>
            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-cream-warm border border-beige text-[10px] font-bold uppercase tracking-wider text-caramel-dark">
              {user?.role}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {isAdmin && (
            <Link to="/admin">
              <Button variant="gold" size="sm">
                <LayoutDashboard className="w-4 h-4" />
                Admin Dashboard
              </Button>
            </Link>
          )}
          <Button variant="outline" size="sm" onClick={() => setTab('settings')}>
            <Settings className="w-4 h-4" />
            Edit
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Menu List Column — Matches Screen 8 */}
        <aside className="space-y-3">
          <div className="bg-white rounded-3xl border border-beige shadow-soft overflow-hidden divide-y divide-beige/70">
            {menuItems.map(({ id, label, icon: Icon, count }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`w-full flex items-center justify-between px-4 py-3.5 text-left transition ${
                    active ? 'bg-cream-warm text-espresso font-bold' : 'text-espresso/85 hover:bg-cream'
                  }`}
                >
                  <span className="flex items-center gap-3 text-sm">
                    <Icon className={`w-4 h-4 ${active ? 'text-caramel-dark' : 'text-espresso/70'}`} />
                    {label}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-muted">
                    {typeof count === 'number' && count > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-beige text-espresso font-bold text-[10px]">
                        {count}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold text-sm transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </aside>

        {/* Active Panel Content */}
        <section className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-beige shadow-soft min-h-[320px]">
          {(activeTab === 'overview' || activeTab === 'orders') && (
            <div className="space-y-4">
              <h2 className="font-serif text-xl font-bold text-espresso">Order History</h2>
              {orders.length === 0 ? (
                <div className="text-center py-10 space-y-3">
                  <Package className="w-10 h-10 text-caramel mx-auto" />
                  <p className="text-sm text-muted">You haven’t placed any orders yet.</p>
                  <Link to="/explore">
                    <Button size="sm">Shop Ethiopian Coffee</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((ord) => (
                    <Link
                      key={ord.id}
                      to={`/tracking/${ord.orderNumber}`}
                      className="block p-4 rounded-2xl bg-cream border border-beige hover:border-caramel transition"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-sm text-espresso">#{ord.orderNumber}</p>
                          <p className="text-xs text-muted">{formatDateTime(ord.createdAt)}</p>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                            ORDER_STATUS_BADGE[ord.orderStatus]?.className || 'bg-beige'
                          }`}
                        >
                          {ORDER_STATUS_BADGE[ord.orderStatus]?.label || ord.orderStatus}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-beige/70 text-xs">
                        <span className="text-muted">
                          {ord.items?.length || 0} item(s) • {ord.paymentMethod}
                        </span>
                        <span className="font-extrabold text-sm text-espresso">
                          {formatETB(ord.total)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <h2 className="font-serif text-xl font-bold text-espresso">Saved Addresses</h2>
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-4 rounded-2xl bg-cream border border-beige flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-sm text-espresso">
                        {addr.label || 'Address'} — {addr.city}, {addr.region}
                        {addr.isDefault && (
                          <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-espresso text-gold-soft">
                            Default
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted mt-0.5">{addr.streetAddress}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      aria-label="Delete address"
                      className="p-2 rounded-full text-muted hover:text-red-700 hover:bg-red-50 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddAddress} className="space-y-3 border-t border-beige pt-5">
                <h3 className="font-bold text-sm text-espresso flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-caramel" /> Add New Address
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    placeholder="Label (e.g. Home, Office)"
                    value={newAddress.label}
                    onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm"
                  />
                  <select
                    value={newAddress.region}
                    onChange={(e) => setNewAddress({ ...newAddress, region: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm"
                  >
                    {ETHIOPIAN_REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    placeholder="City"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm"
                  />
                  <input
                    required
                    placeholder="Street address / landmark"
                    value={newAddress.streetAddress}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, streetAddress: e.target.value })
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-espresso">
                  <input
                    type="checkbox"
                    checked={newAddress.isDefault}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, isDefault: e.target.checked })
                    }
                    className="accent-espresso"
                  />
                  Set as default delivery address
                </label>
                <div>
                  <Button type="submit" size="sm" loading={saving}>
                    Save Address
                  </Button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="space-y-4">
              <h2 className="font-serif text-xl font-bold text-espresso">Saved Wishlist</h2>
              {wishlistItems.length === 0 ? (
                <div className="text-center py-10 space-y-3">
                  <Heart className="w-10 h-10 text-caramel mx-auto" />
                  <p className="text-sm text-muted">No saved coffees yet.</p>
                  <Link to="/explore">
                    <Button size="sm">Discover Coffee</Button>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3.5">
                  {wishlistItems.map((w) => (
                    <ProductCard key={w.id} product={w.product} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <form onSubmit={handleProfileSave} className="space-y-4 max-w-md">
              <h2 className="font-serif text-xl font-bold text-espresso">Edit Personal Details</h2>
              <div>
                <label className="block text-xs font-bold text-espresso mb-1">Full Name</label>
                <input
                  required
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm focus:outline-none focus:border-caramel"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-espresso mb-1">Email Address</label>
                <input
                  disabled
                  value={user?.email || ''}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-beige/60 border border-beige text-sm text-muted cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-espresso mb-1">Phone Number</label>
                <input
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="+251 9XX XXX XXX"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm focus:outline-none focus:border-caramel"
                />
              </div>
              <Button type="submit" loading={saving}>
                Save Changes
              </Button>
            </form>
          )}

          {activeTab === 'password' && (
            <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
              <h2 className="font-serif text-xl font-bold text-espresso">Change Password</h2>
              <div>
                <label className="block text-xs font-bold text-espresso mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-espresso mb-1">New Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-espresso mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige text-sm"
                />
              </div>
              <Button type="submit" loading={saving}>
                Update Password
              </Button>
            </form>
          )}

          {activeTab === 'help' && (
            <div className="space-y-4">
              <h2 className="font-serif text-xl font-bold text-espresso">Help & Support</h2>
              <p className="text-sm text-muted leading-relaxed">
                Questions about your coffee order, delivery timeline, or wholesale roasting? Reach
                our demonstration support team:
              </p>
              <div className="p-4 rounded-2xl bg-cream border border-beige space-y-1.5 text-sm">
                <p>
                  <strong>Email:</strong> hello@bunacoffee.et
                </p>
                <p>
                  <strong>Phone:</strong> +251 911 000 001
                </p>
                <p>
                  <strong>Hours:</strong> Mon – Sat, 8:00 AM – 6:00 PM EAT
                </p>
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-3">
              <h2 className="font-serif text-xl font-bold text-espresso">About Buna Coffee</h2>
              <p className="text-sm text-muted leading-relaxed">
                Buna Coffee is a full-stack demonstration e-commerce marketplace celebrating
                Ethiopia’s world-renowned coffee regions — Sidama, Yirgacheffe, and Jimma. Built
                with React, Vite, Tailwind CSS, Node.js, Express, PostgreSQL, and Prisma ORM.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
