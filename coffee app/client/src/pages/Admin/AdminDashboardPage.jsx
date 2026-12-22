import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Coffee,
  ShoppingBag,
  Users,
  Plus,
  Pencil,
  Trash2,
  Search,
  AlertTriangle,
  TrendingUp,
  X,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  ORDER_STATUS_BADGE,
  ORDER_STATUS_STEPS,
  PAYMENT_STATUS_BADGE,
  formatDateTime,
  formatETB,
  formatRoast,
} from '../../utils/format';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { PageLoader } from '../../components/common/Loader';

const EMPTY_PRODUCT_FORM = {
  name: '',
  description: '',
  price: '',
  stock: '25',
  roastLevel: 'MEDIUM',
  processingMethod: 'Washed',
  coffeeVariety: 'Ethiopian Heirloom',
  flavorNotes: 'Floral, Citrus, Honey',
  weight: '250g',
  categoryId: '',
  regionId: '',
  image: '/images/coffee-sidama.jpg',
  isFeatured: false,
  isDrink: false,
};

export const AdminDashboardPage = () => {
  const { toast } = useToast();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [regions, setRegions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);

  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');

  // Product modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, prodRes, catRes, regRes, ordRes, custRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/products', { params: { limit: 50, includeInactive: 'true' } }),
        api.get('/categories'),
        api.get('/regions'),
        api.get('/admin/orders', { params: { limit: 50 } }),
        api.get('/admin/customers'),
      ]);
      setDashboard(dashRes.data.data);
      setProducts(prodRes.data.data || []);
      setCategories(catRes.data.data || []);
      setRegions(regRes.data.data || []);
      setOrders(ordRes.data.data || []);
      setCustomers(custRes.data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      categoryId: categories[0]?.id || '',
      regionId: regions[0]?.id || '',
    });
    setImageFile(null);
    setProductModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      roastLevel: product.roastLevel,
      processingMethod: product.processingMethod,
      coffeeVariety: product.coffeeVariety,
      flavorNotes: (product.flavorNotes || []).join(', '),
      weight: product.weight,
      categoryId: product.categoryId,
      regionId: product.regionId,
      image: product.image,
      isFeatured: Boolean(product.isFeatured),
      isDrink: Boolean(product.isDrink),
    });
    setImageFile(null);
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const fd = new FormData();
      Object.entries(productForm).forEach(([k, v]) => {
        fd.append(k, String(v));
      });
      if (imageFile) {
        fd.append('imageFile', imageFile);
      }

      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Product updated');
      } else {
        await api.post('/products', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Product created');
      }
      setProductModalOpen(false);
      await fetchAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      toast.success('Product deleted');
      setDeleteTarget(null);
      await fetchAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleUpdateOrder = async (orderId, payload) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, payload);
      toast.success('Order status updated');
      await fetchAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleToggleCustomer = async (customer) => {
    try {
      await api.put(`/admin/customers/${customer.id}/status`, {
        isActive: !customer.isActive,
      });
      toast.success(`${customer.fullName} ${customer.isActive ? 'deactivated' : 'activated'}`);
      await fetchAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading && !dashboard) return <PageLoader message="Loading admin workspace..." />;

  const stats = dashboard?.stats || {
    totalProducts: 0,
    totalCustomers: 0,
    totalOrders: 0,
    totalSales: 0,
    lowStockCount: 0,
  };

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderStatusFilter === 'ALL' || o.orderStatus === orderStatusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.shippingName.toLowerCase().includes(q) ||
      o.shippingEmail.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const maxSaleBar = Math.max(
    1,
    ...(dashboard?.salesSeries || []).map((d) => Number(d.revenue))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-caramel">
            Store Administration
          </span>
          <h1 className="font-serif text-3xl font-bold text-espresso">Buna Coffee Admin</h1>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="w-4 h-4" /> Add Coffee Product
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
        {[
          { id: 'overview', label: 'Overview', icon: LayoutDashboard },
          { id: 'products', label: `Products (${products.length})`, icon: Coffee },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
          { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition border ${
              tab === id
                ? 'bg-espresso text-cream border-espresso shadow-soft'
                : 'bg-white text-espresso border-beige hover:border-caramel'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Sales', value: formatETB(stats.totalSales), icon: TrendingUp },
              { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag },
              { label: 'Products', value: stats.totalProducts, icon: Coffee },
              { label: 'Customers', value: stats.totalCustomers, icon: Users },
            ].map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="bg-white rounded-3xl p-5 border border-beige shadow-soft space-y-2"
              >
                <div className="w-10 h-10 rounded-xl bg-cream-warm text-caramel flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-muted">{label}</p>
                <p className="font-serif text-2xl font-bold text-espresso">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sales Overview Bars */}
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-beige shadow-soft space-y-4">
              <h2 className="font-serif text-xl font-bold text-espresso">Sales Overview</h2>
              {dashboard?.salesSeries?.length > 0 ? (
                <div className="flex items-end gap-3 h-44 pt-4">
                  {dashboard.salesSeries.map((point) => (
                    <div key={point.date} className="flex-1 flex flex-col items-center gap-2">
                      <span className="text-[10px] font-bold text-espresso">
                        {formatETB(point.revenue)}
                      </span>
                      <div
                        className="w-full rounded-t-xl bg-espresso hover:bg-caramel transition min-h-[12px]"
                        style={{ height: `${Math.max(8, (point.revenue / maxSaleBar) * 120)}px` }}
                      />
                      <span className="text-[10px] text-muted">{point.date.slice(5)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted py-12 text-center">
                  No sales recorded in the last 30 days yet.
                </p>
              )}
            </div>

            {/* Low-Stock Alerts */}
            <div className="bg-white rounded-3xl p-6 border border-beige shadow-soft space-y-3">
              <h2 className="font-serif text-xl font-bold text-espresso flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                Low Stock
              </h2>
              {dashboard?.lowStockProducts?.length > 0 ? (
                <div className="space-y-2.5">
                  {dashboard.lowStockProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-amber-50 border border-amber-200"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-espresso truncate">{p.name}</p>
                        <p className="text-[11px] text-muted">{p.region?.name}</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-950 text-xs font-bold shrink-0">
                        {p.stock} left
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted py-8 text-center">All products well stocked.</p>
              )}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white rounded-3xl p-6 border border-beige shadow-soft space-y-4 overflow-x-auto">
            <h2 className="font-serif text-xl font-bold text-espresso">Recent Orders</h2>
            <table className="w-full text-sm text-left min-w-[600px]">
              <thead className="text-xs uppercase text-muted border-b border-beige">
                <tr>
                  <th className="py-2.5 pr-4">Order #</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Total</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige/70">
                {(dashboard?.recentOrders || []).map((ord) => (
                  <tr key={ord.id}>
                    <td className="py-3 pr-4 font-bold text-espresso">#{ord.orderNumber}</td>
                    <td className="py-3 pr-4">{ord.shippingName}</td>
                    <td className="py-3 pr-4 font-semibold">{formatETB(ord.total)}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          ORDER_STATUS_BADGE[ord.orderStatus]?.className || 'bg-beige'
                        }`}
                      >
                        {ORDER_STATUS_BADGE[ord.orderStatus]?.label || ord.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 text-xs text-muted">{formatDateTime(ord.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PRODUCTS TAB */}
      {tab === 'products' && (
        <div className="bg-white rounded-3xl p-5 border border-beige shadow-soft overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[720px]">
            <thead className="text-xs uppercase text-muted border-b border-beige">
              <tr>
                <th className="py-3 pr-4">Product</th>
                <th className="py-3 pr-4">Region</th>
                <th className="py-3 pr-4">Roast</th>
                <th className="py-3 pr-4">Price</th>
                <th className="py-3 pr-4">Stock</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige/70">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-11 h-11 rounded-xl object-cover bg-cream-warm shrink-0"
                      />
                      <div>
                        <p className="font-bold text-espresso">{p.name}</p>
                        <p className="text-[11px] text-muted">{p.category?.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4">{p.region?.name}</td>
                  <td className="py-3 pr-4">{formatRoast(p.roastLevel)}</td>
                  <td className="py-3 pr-4 font-bold">{formatETB(p.price)}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        p.stock <= 15
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-emerald-100 text-emerald-900'
                      }`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      aria-label={`Edit ${p.name}`}
                      className="p-2 rounded-xl hover:bg-beige text-espresso transition"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      aria-label={`Delete ${p.name}`}
                      className="p-2 rounded-xl hover:bg-red-50 text-red-700 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search order #, name, or email..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-beige text-sm"
              />
            </div>
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="px-4 py-2.5 rounded-2xl bg-white border border-beige text-sm font-semibold"
            >
              <option value="ALL">All Statuses</option>
              {ORDER_STATUS_STEPS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div className="space-y-3">
            {filteredOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-3xl p-5 border border-beige shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-espresso">#{ord.orderNumber}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        PAYMENT_STATUS_BADGE[ord.paymentStatus]?.className || 'bg-beige'
                      }`}
                    >
                      {ord.paymentMethod}: {ord.paymentStatus}
                    </span>
                  </div>
                  <p className="text-sm text-espresso/85">
                    {ord.shippingName} • {ord.shippingPhone} • {ord.shippingCity},{' '}
                    {ord.shippingRegion}
                  </p>
                  <p className="text-xs text-muted">
                    {formatDateTime(ord.createdAt)} • {ord.items?.length || 0} item(s) •{' '}
                    <strong className="text-espresso">{formatETB(ord.total)}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={ord.orderStatus}
                    onChange={(e) => handleUpdateOrder(ord.id, { orderStatus: e.target.value })}
                    aria-label={`Update status for order ${ord.orderNumber}`}
                    className="px-3 py-2 rounded-xl bg-cream border border-beige text-xs font-bold text-espresso"
                  >
                    {ORDER_STATUS_STEPS.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                    <option value="CANCELLED">Cancelled</option>
                  </select>

                  <select
                    value={ord.paymentStatus}
                    onChange={(e) => handleUpdateOrder(ord.id, { paymentStatus: e.target.value })}
                    aria-label={`Update payment status for order ${ord.orderNumber}`}
                    className="px-3 py-2 rounded-xl bg-cream border border-beige text-xs font-bold text-espresso"
                  >
                    <option value="PENDING">Payment: Pending</option>
                    <option value="PAID">Payment: Paid</option>
                    <option value="FAILED">Payment: Failed</option>
                    <option value="REFUNDED">Payment: Refunded</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CUSTOMERS TAB */}
      {tab === 'customers' && (
        <div className="bg-white rounded-3xl p-5 border border-beige shadow-soft overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[640px]">
            <thead className="text-xs uppercase text-muted border-b border-beige">
              <tr>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Phone</th>
                <th className="py-3 pr-4">Orders</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige/70">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 pr-4">
                    <p className="font-bold text-espresso">{c.fullName}</p>
                    <p className="text-xs text-muted">{c.email}</p>
                  </td>
                  <td className="py-3 pr-4 text-xs">{c.phone || '—'}</td>
                  <td className="py-3 pr-4 font-semibold">{c._count?.orders || 0}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        c.isActive
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <Button
                      size="sm"
                      variant={c.isActive ? 'danger' : 'outline'}
                      onClick={() => handleToggleCustomer(c)}
                    >
                      {c.isActive ? 'Suspend' : 'Activate'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Create / Edit Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-espresso/60 backdrop-blur-xs overflow-y-auto">
          <form
            onSubmit={handleSaveProduct}
            className="bg-cream-light rounded-3xl border border-beige shadow-elevated max-w-2xl w-full p-6 space-y-4 my-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold text-espresso">
                {editingProduct ? 'Edit Coffee Product' : 'Add Coffee Product'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-2 rounded-full hover:bg-beige"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Product Name</label>
                <input
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-beige text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Price (ETB)</label>
                <input
                  required
                  type="number"
                  min="1"
                  step="0.01"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-beige text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Stock Quantity</label>
                <input
                  required
                  type="number"
                  min="0"
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-beige text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Category</label>
                <select
                  required
                  value={productForm.categoryId}
                  onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-beige text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Region</label>
                <select
                  required
                  value={productForm.regionId}
                  onChange={(e) => setProductForm({ ...productForm, regionId: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-beige text-sm"
                >
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Roast Level</label>
                <select
                  value={productForm.roastLevel}
                  onChange={(e) => setProductForm({ ...productForm, roastLevel: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-beige text-sm"
                >
                  <option value="LIGHT">Light</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="MEDIUM_DARK">Medium-Dark</option>
                  <option value="DARK">Dark</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Processing Method</label>
                <input
                  value={productForm.processingMethod}
                  onChange={(e) =>
                    setProductForm({ ...productForm, processingMethod: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-beige text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Flavor Notes (comma-separated)</label>
                <input
                  value={productForm.flavorNotes}
                  onChange={(e) => setProductForm({ ...productForm, flavorNotes: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-beige text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Upload Image (Optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="w-full text-xs py-1.5"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  minLength={10}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-beige text-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-5 text-xs font-semibold">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={productForm.isFeatured}
                  onChange={(e) => setProductForm({ ...productForm, isFeatured: e.target.checked })}
                  className="accent-espresso"
                />
                Featured Product
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={productForm.isDrink}
                  onChange={(e) => setProductForm({ ...productForm, isDrink: e.target.checked })}
                  className="accent-espresso"
                />
                Prepared Beverage (Sugar/Milk options)
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setProductModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={savingProduct}>
                {editingProduct ? 'Save Changes' : 'Create Product'}
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name}?`}
        description="This action permanently removes this product from the storefront catalog."
        confirmLabel="Delete Product"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteProduct}
      />
    </div>
  );
};
