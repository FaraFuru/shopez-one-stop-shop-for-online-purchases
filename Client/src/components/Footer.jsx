import { Link } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, Truck, CreditCard } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2 text-white">
              <ShoppingBag className="w-6 h-6 text-indigo-400" />
              <span className="text-xl font-extrabold">ShopEZ</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Your one-stop destination for effortless online shopping, authentic customer reviews,
              and seamless order management.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Categories
            </h3>
            <ul className="space-y-2 text-sm">
              {['Fashion', 'Electronics', 'Mobiles', 'Groceries', 'Sports-Equipment'].map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/products?category=${encodeURIComponent(cat)}`}
                    className="hover:text-white transition"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Account
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/products" className="hover:text-white transition">
                  Browse Catalog
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white transition">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white transition">
                  My Orders
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-white transition">
                  Login / Register
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Why ShopEZ
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Secure JWT & Server-Verified Checkout</span>
              </li>
              <li className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>Fast Tracked Delivery</span>
              </li>
              <li className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Flexible Payment Options</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ShopEZ E-Commerce Platform. Built with MERN Stack.</p>
          <p>All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

