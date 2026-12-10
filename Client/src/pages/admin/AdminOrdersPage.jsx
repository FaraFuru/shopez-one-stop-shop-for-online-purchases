import { useEffect, useState, useCallback } from 'react';
import { ShoppingBag, RefreshCw, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import { formatCurrency, handleImageError } from '../../utils/format';

const STATUS_OPTIONS = ['order placed', 'in-transit', 'delivered', 'cancelled'];

const BADGE_STYLES = {
  'order placed': 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  'in-transit': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  delivered: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  cancelled: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [draftStatus, setDraftStatus] = useState({});
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders');
      const list = Array.isArray(data) ? data : [];
      setOrders(list);
      const initialDrafts = {};
      list.forEach((o) => {
        initialDrafts[o._id] = o.orderStatus;
      });
      setDraftStatus(initialDrafts);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to fetch orders'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusUpdate = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { orderStatus: nextStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data : o)));
      setDraftStatus((prev) => ({ ...prev, [orderId]: data.orderStatus }));
      toast.success(`Order status updated to "${data.orderStatus}"`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update status'));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <ShoppingBag className="w-7 h-7 text-amber-400" />
        <div>
          <h1 className="text-2xl font-extrabold text-white">All Orders ({orders.length})</h1>
          <p className="text-sm text-slate-400">Track customer shipments and update fulfillment status</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-40 rounded-2xl bg-slate-900 border border-slate-800 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-400">
          No customer orders have been placed yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isCancelled = order.orderStatus === 'cancelled';
            return (
              <article
                key={order._id}
                className="bg-slate-900 rounded-2xl border border-slate-800 p-5 flex flex-col md:flex-row gap-5"
              >
                <img
                  src={order.mainImg}
                  alt={order.title}
                  onError={handleImageError}
                  className="w-full md:w-36 h-36 rounded-xl object-cover bg-slate-950 shrink-0"
                />

                <div className="flex-1 space-y-2.5 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="font-bold text-white text-base">{order.title}</h2>
                      <p className="text-xs text-slate-400 line-clamp-1">{order.description}</p>
                    </div>
                    <span
                      className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full border ${
                        BADGE_STYLES[order.orderStatus] || 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-300">
                    <div>
                      <span className="text-slate-500">Size:</span> <strong>{order.size}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Quantity:</span> <strong>{order.quantity}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Paid:</span>{' '}
                      <strong className="text-amber-400">{formatCurrency(order.finalPrice)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Payment:</span> <strong>{order.paymentMethod}</strong>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-400 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                    <p>
                      <strong className="text-slate-300">Customer:</strong> {order.name} ({order.email})
                    </p>
                    <p>
                      <strong className="text-slate-300">Mobile:</strong> {order.mobile}
                    </p>
                    <p>
                      <strong className="text-slate-300">Address:</strong> {order.address}, {order.pincode}
                    </p>
                    <p>
                      <strong className="text-slate-300">Ordered:</strong> {order.orderDate} ·{' '}
                      <strong className="text-slate-300">User ID:</strong>{' '}
                      <span className="font-mono">{String(order.userId).slice(-8)}</span>
                    </p>
                  </div>

                  {!isCancelled && (
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <select
                        aria-label={`Status for order ${order._id}`}
                        value={draftStatus[order._id] || order.orderStatus}
                        onChange={(e) =>
                          setDraftStatus((prev) => ({ ...prev, [order._id]: e.target.value }))
                        }
                        className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs font-semibold text-white focus:border-indigo-500 focus:outline-none"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={updatingId === order._id}
                        onClick={() =>
                          handleStatusUpdate(order._id, draftStatus[order._id] || order.orderStatus)
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 disabled:opacity-50 transition"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Update
                      </button>

                      <button
                        type="button"
                        disabled={updatingId === order._id}
                        onClick={() => handleStatusUpdate(order._id, 'cancelled')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600/90 text-white text-xs font-bold hover:bg-rose-600 disabled:opacity-50 transition"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

