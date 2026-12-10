import { useEffect, useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Package, LogOut, XCircle, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, handleImageError } from '../../utils/format';

const STATUS_STYLES = {
  'order placed': 'bg-blue-50 text-blue-700 border-blue-200',
  'in-transit': 'bg-amber-50 text-amber-700 border-amber-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders/my-orders');
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const handleCancelOrder = async (orderId) => {
    setCancellingId(orderId);
    try {
      const { data } = await api.put(`/orders/${orderId}/cancel`);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data : o)));
      toast.success('Order cancelled and stock restored');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to cancel order'));
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Profile Sidebar Card */}
        <aside className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 font-extrabold text-lg flex items-center justify-center">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <h1 className="font-extrabold text-slate-900 truncate">{user?.username}</h1>
              <span className="inline-block text-[11px] uppercase font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600">
                {user?.usertype}
              </span>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100 text-sm">
            <div className="flex items-center gap-2.5 text-slate-600">
              <User className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="truncate">{user?.username}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-600">
              <Mail className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="truncate">{user?.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-600">
              <Package className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Total Orders: <strong className="text-slate-900">{orders.length}</strong></span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-rose-600 text-white font-bold text-sm hover:bg-rose-700 transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </aside>

        {/* Order History */}
        <section className="lg:col-span-3 space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900">My Orders</h2>

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="h-40 rounded-2xl bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3 shadow-xs">
              <ShoppingBag className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="text-lg font-bold text-slate-900">No orders yet</h3>
              <p className="text-sm text-slate-500">
                When you place an order, it will appear right here with live status tracking.
              </p>
              <Link
                to="/products"
                className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const canCancel =
                  order.orderStatus === 'order placed' || order.orderStatus === 'in-transit';
                return (
                  <article
                    key={order._id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row gap-5 shadow-xs"
                  >
                    <img
                      src={order.mainImg}
                      alt={order.title}
                      onError={handleImageError}
                      className="w-full sm:w-32 h-32 rounded-xl object-cover bg-slate-100 shrink-0"
                    />

                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-slate-900 text-base">{order.title}</h3>
                          <p className="text-xs text-slate-500 line-clamp-1">{order.description}</p>
                        </div>
                        <span
                          className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full border ${
                            STATUS_STYLES[order.orderStatus] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-600 pt-1">
                        <div>
                          <span className="text-slate-400">Size:</span>{' '}
                          <strong className="text-slate-800">{order.size}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400">Quantity:</span>{' '}
                          <strong className="text-slate-800">{order.quantity}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400">Total Paid:</span>{' '}
                          <strong className="text-indigo-600">
                            {formatCurrency(order.finalPrice)}
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-400">Payment:</span>{' '}
                          <strong className="text-slate-800">{order.paymentMethod}</strong>
                        </div>
                      </div>

                      <div className="text-xs text-slate-500 space-y-0.5">
                        <p>
                          <strong className="text-slate-700">Shipping to:</strong> {order.name} —{' '}
                          {order.address}, {order.pincode}
                        </p>
                        <p>
                          <strong className="text-slate-700">Ordered on:</strong> {order.orderDate}{' '}
                          {order.deliveryDate && (
                            <>
                              · <strong className="text-slate-700">Est. Delivery:</strong>{' '}
                              {order.deliveryDate}
                            </>
                          )}
                        </p>
                      </div>

                      {canCancel && (
                        <div className="pt-2">
                          <button
                            type="button"
                            disabled={cancellingId === order._id}
                            onClick={() => handleCancelOrder(order._id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 disabled:opacity-50 transition"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            {cancellingId === order._id ? 'Cancelling...' : 'Cancel Order'}
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

