import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Package,
  ShoppingBag,
  DollarSign,
  PlusCircle,
  AlertTriangle,
  Image as ImageIcon,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import { formatCurrency, handleImageError } from '../../utils/format';

const PIE_COLORS = ['#6366f1', '#f59e0b', '#10b981', '#f43f5e'];

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [bannerUrl, setBannerUrl] = useState('');
  const [currentBanner, setCurrentBanner] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingBanner, setUpdatingBanner] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [analyticsRes, configRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/config'),
      ]);
      setAnalytics(analyticsRes.data);
      const b = configRes.data?.banner || '';
      setCurrentBanner(b);
      setBannerUrl(b);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load dashboard data'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleUpdateBanner = async (e) => {
    e.preventDefault();
    if (!bannerUrl.trim()) {
      toast.error('Please enter a valid banner image URL');
      return;
    }
    setUpdatingBanner(true);
    try {
      const { data } = await api.put('/admin/banner', { banner: bannerUrl.trim() });
      setCurrentBanner(data.banner);
      toast.success('Home banner updated successfully!');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update banner'));
    } finally {
      setUpdatingBanner(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-900 border border-slate-800 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Seller Dashboard</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Monitor store performance, inventory levels, orders, and storefront banner
          </p>
        </div>
        <Link
          to="/admin/new-product"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm hover:bg-amber-300 transition shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          Add New Product
        </Link>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-400">Total Users</span>
            <Users className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-extrabold text-white">
              {analytics?.totalUsers ?? 0}
            </span>
            <Link
              to="/admin/users"
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 border border-amber-400/30 px-2.5 py-1 rounded-lg"
            >
              View all
            </Link>
          </div>
        </div>

        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-400">All Products</span>
            <Package className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-extrabold text-white">
              {analytics?.totalProducts ?? 0}
            </span>
            <Link
              to="/admin/products"
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 border border-amber-400/30 px-2.5 py-1 rounded-lg"
            >
              View all
            </Link>
          </div>
        </div>

        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-400">All Orders</span>
            <ShoppingBag className="w-5 h-5 text-amber-400" />
          </div>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-extrabold text-white">
              {analytics?.totalOrders ?? 0}
            </span>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 border border-amber-400/30 px-2.5 py-1 rounded-lg"
            >
              View all
            </Link>
          </div>
        </div>

        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-400">Total Revenue</span>
            <DollarSign className="w-5 h-5 text-sky-400" />
          </div>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-extrabold text-white">
              {formatCurrency(analytics?.totalRevenue ?? 0)}
            </span>
            <span className="text-xs text-emerald-400 font-semibold">
              {analytics?.deliveredOrders ?? 0} delivered
            </span>
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Revenue & Catalog by Category</h2>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.revenueByCategory || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="revenue" name="Revenue ($)" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
          <div className="flex items-center gap-2 mb-5">
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Order Status Distribution</h2>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={(analytics?.ordersByStatus || []).filter((d) => d.count > 0)}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {(analytics?.ordersByStatus || []).map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#cbd5e1' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Low Stock Inventory & Update Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Alerts */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-bold text-white">Low Stock Inventory Alert</h2>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-400/15 text-amber-300">
              {analytics?.lowStockProducts?.length || 0} items &lt; 10
            </span>
          </div>

          {!analytics?.lowStockProducts?.length ? (
            <p className="text-sm text-slate-400">All products are well stocked.</p>
          ) : (
            <div className="space-y-3">
              {analytics.lowStockProducts.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-white truncate">{item.title}</p>
                    <p className="text-xs text-slate-400">{item.category}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300">
                      {item.stock} left
                    </span>
                    <Link
                      to={`/admin/update-product/${item._id}`}
                      className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                    >
                      Restock
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Update Home Banner */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Update Storefront Banner</h2>
          </div>

          <div className="aspect-[16/6] rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
            <img
              src={bannerUrl || currentBanner}
              alt="Storefront Banner Preview"
              onError={handleImageError}
              className="w-full h-full object-cover"
            />
          </div>

          <form onSubmit={handleUpdateBanner} className="space-y-3">
            <div>
              <label htmlFor="banner-url" className="block text-xs font-semibold text-slate-400 mb-1.5">
                Banner Image URL
              </label>
              <input
                id="banner-url"
                type="url"
                required
                placeholder="https://images.unsplash.com/..."
                value={bannerUrl}
                onChange={(e) => setBannerUrl(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={updatingBanner}
              className="px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm hover:bg-amber-300 disabled:opacity-60 transition"
            >
              {updatingBanner ? 'Updating...' : 'Update Banner'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

