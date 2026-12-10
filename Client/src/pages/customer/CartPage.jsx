import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingCart, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import CheckoutModal from '../../components/CheckoutModal';
import {
  formatCurrency,
  calculateDiscountedPrice,
  handleImageError,
} from '../../utils/format';

export default function CartPage() {
  const { cartItems, cartLoading, updateCartQuantity, removeFromCart } = useCart();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const totalMRP =
    Math.round(
      cartItems.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0) * 100
    ) / 100;

  const finalPrice =
    Math.round(
      cartItems.reduce(
        (sum, item) =>
          sum + calculateDiscountedPrice(item.price, item.discount) * Number(item.quantity),
        0
      ) * 100
    ) / 100;

  const totalDiscount = Math.round((totalMRP - finalPrice) * 100) / 100;
  const deliveryCharges = 0;

  if (cartLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-6">
        Shopping Cart ({cartItems.length})
      </h1>

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Your cart is empty</h2>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Looks like you haven&apos;t added anything to your cart yet. Explore our catalog for great
            deals!
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 transition"
          >
            Start Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => {
              const unitFinal = calculateDiscountedPrice(item.price, item.discount);
              return (
                <div
                  key={item._id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 shadow-xs"
                >
                  <Link
                    to={`/product/${item.productId}`}
                    className="w-full sm:w-32 h-32 rounded-xl overflow-hidden bg-slate-100 shrink-0"
                  >
                    <img
                      src={item.mainImg}
                      alt={item.title}
                      onError={handleImageError}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <Link
                          to={`/product/${item.productId}`}
                          className="font-bold text-slate-900 hover:text-indigo-600 transition"
                        >
                          {item.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item._id)}
                          aria-label={`Remove ${item.title}`}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                        {item.description}
                      </p>
                      <span className="inline-block mt-2 text-xs font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        Size: {item.size}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                      <div className="inline-flex items-center rounded-xl border border-slate-300 bg-slate-50">
                        <button
                          type="button"
                          aria-label="Decrease item quantity"
                          disabled={item.quantity <= 1}
                          onClick={() => updateCartQuantity(item._id, item.quantity - 1)}
                          className="p-2 text-slate-700 hover:bg-slate-200/70 disabled:opacity-40 rounded-l-xl"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 text-sm font-bold text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase item quantity"
                          onClick={() => updateCartQuantity(item._id, item.quantity + 1)}
                          className="p-2 text-slate-700 hover:bg-slate-200/70 rounded-r-xl"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="text-base font-extrabold text-slate-900">
                          {formatCurrency(unitFinal * item.quantity)}
                        </div>
                        {item.discount > 0 && (
                          <div className="text-xs text-slate-400">
                            <span className="line-through mr-1.5">
                              {formatCurrency(item.price * item.quantity)}
                            </span>
                            <span className="text-emerald-600 font-semibold">
                              {item.discount}% off
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Price Details Summary */}
          <aside className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5 sticky top-24">
            <h2 className="text-lg font-extrabold text-slate-900 pb-3 border-b border-slate-100">
              Price Details
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Total MRP</span>
                <span className="font-semibold text-slate-900">{formatCurrency(totalMRP)}</span>
              </div>
              <div className="flex justify-between text-emerald-600">
                <span>Discount on MRP</span>
                <span className="font-semibold">- {formatCurrency(totalDiscount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charges</span>
                <span className="font-semibold text-emerald-600">
                  {deliveryCharges === 0 ? 'FREE' : formatCurrency(deliveryCharges)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-extrabold text-slate-900">
                <span>Final Price</span>
                <span className="text-indigo-600">{formatCurrency(finalPrice)}</span>
              </div>
            </div>

            {totalDiscount > 0 && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 text-center">
                You are saving {formatCurrency(totalDiscount)} on this order!
              </div>
            )}

            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 transition shadow-sm"
            >
              Place Order
            </button>

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Safe & Secure Payments</span>
            </div>
          </aside>
        </div>
      )}

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        mode="cart"
        totalAmount={finalPrice}
      />
    </div>
  );
}

