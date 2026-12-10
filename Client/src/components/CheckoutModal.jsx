import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, CheckCircle2, ShieldCheck, PackageCheck, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/format';

const PAYMENT_METHODS = ['Credit/Debit Card', 'UPI', 'Netbanking', 'COD'];

export default function CheckoutModal({
  isOpen,
  onClose,
  mode = 'cart', // 'cart' | 'buy-now'
  buyNowItem = null, // { productId, title, size, quantity, unitPrice, totalAmount }
  totalAmount = 0,
  onOrderSuccess,
}) {
  const dialogRef = useRef(null);
  const { user } = useAuth();
  const { clearCartLocal } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    address: '',
    pincode: '',
    paymentMethod: 'Credit/Debit Card',
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrders, setConfirmedOrders] = useState(null);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || user.username || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setConfirmedOrders(null);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleClose = () => {
    setConfirmedOrders(null);
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let response;
      if (mode === 'buy-now' && buyNowItem) {
        response = await api.post('/orders/buy-now', {
          productId: buyNowItem.productId,
          size: buyNowItem.size,
          quantity: buyNowItem.quantity,
          ...form,
        });
      } else {
        response = await api.post('/orders/place-cart-order', form);
        clearCartLocal();
      }

      const orders = response.data?.orders || [];
      setConfirmedOrders(orders);
      toast.success('Order placed successfully!');
      onOrderSuccess?.(orders);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to place order'));
    } finally {
      setSubmitting(false);
    }
  };

  const displayTotal = mode === 'buy-now' && buyNowItem ? buyNowItem.totalAmount : totalAmount;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="checkout-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white p-0 text-slate-900 shadow-2xl border border-slate-200 overflow-hidden"
    >
      {confirmedOrders ? (
        <div className="p-6 sm:p-8 text-center space-y-5">
          <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div>
            <h1 id="checkout-dialog-title" className="text-2xl font-extrabold text-slate-900">
              Order Confirmed!
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Thank you for shopping with ShopEZ. Your order has been received and is being prepared.
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 text-left space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Order Reference</span>
              <span className="font-mono font-semibold text-slate-900">
                #{confirmedOrders[0]?._id?.slice(-8).toUpperCase()}
                {confirmedOrders.length > 1 ? ` (+${confirmedOrders.length - 1} items)` : ''}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Estimated Delivery</span>
              <span className="font-semibold text-slate-900">
                {confirmedOrders[0]?.deliveryDate || 'Within 5 days'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Method</span>
              <span className="font-semibold text-slate-900">
                {confirmedOrders[0]?.paymentMethod}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200">
              <span className="font-semibold text-slate-700">Total Paid</span>
              <span className="font-extrabold text-indigo-600">
                {formatCurrency(
                  confirmedOrders.reduce((sum, o) => sum + (Number(o.finalPrice) || 0), 0)
                )}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                handleClose();
                navigate('/profile');
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
            >
              <PackageCheck className="w-4 h-4" />
              View My Orders
            </button>
            <button
              type="button"
              onClick={() => {
                handleClose();
                navigate('/products');
              }}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-200">
            <div>
              <h1 id="checkout-dialog-title" className="text-lg font-bold text-slate-900">
                Secure Checkout
              </h1>
              <p className="text-xs text-slate-500">
                {mode === 'buy-now' && buyNowItem
                  ? `${buyNowItem.title} (Size: ${buyNowItem.size}, Qty: ${buyNowItem.quantity})`
                  : 'Complete shipping details to confirm your order'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close checkout dialog"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  id="checkout-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>

              <div>
                <label htmlFor="checkout-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  id="checkout-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-mobile" className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number *
                </label>
                <input
                  id="checkout-mobile"
                  name="mobile"
                  type="tel"
                  autoComplete="tel"
                  required
                  placeholder="+1 555-0199"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>

              <div>
                <label htmlFor="checkout-pincode" className="block text-xs font-semibold text-slate-700 mb-1">
                  Pincode / ZIP Code *
                </label>
                <input
                  id="checkout-pincode"
                  name="pincode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  required
                  placeholder="95112"
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div>
            </div>

            <div>
              <label htmlFor="checkout-address" className="block text-xs font-semibold text-slate-700 mb-1">
                Shipping Address *
              </label>
              <textarea
                id="checkout-address"
                name="address"
                rows={2}
                autoComplete="street-address"
                required
                placeholder="Street, apartment, city, state"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <fieldset>
              <legend className="text-xs font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
                Payment Method *
              </legend>
              <div className="grid grid-cols-2 gap-2.5">
                {PAYMENT_METHODS.map((method) => (
                  <label
                    key={method}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium cursor-pointer transition ${
                      form.paymentMethod === method
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={form.paymentMethod === method}
                      onChange={() => setForm({ ...form, paymentMethod: method })}
                      className="accent-indigo-600"
                    />
                    <span>{method}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 border border-slate-200">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>256-bit Encrypted & Verified</span>
              </div>
              <div className="text-right">
                <div className="text-[11px] uppercase font-semibold text-slate-500">Order Total</div>
                <div className="text-lg font-extrabold text-slate-900">
                  {formatCurrency(displayTotal)}
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 disabled:opacity-60 transition shadow-sm"
              >
                {submitting ? 'Processing Order...' : `Confirm & Pay ${formatCurrency(displayTotal)}`}
              </button>
            </div>
          </form>
        </div>
      )}
    </dialog>
  );
}

