import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, ShoppingCart, User, ShieldCheck, ShoppingBag, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('search') || '';
    setSearchQuery(q);
  }, [location.search]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-indigo-600 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <div className="bg-white/15 p-1.5 rounded-lg group-hover:bg-white/25 transition">
              <ShoppingBag className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-extrabold tracking-tight">ShopEZ</span>
          </Link>

          {/* Search Bar (Desktop) */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl" role="search">
            <div className="relative w-full">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Electronics, Fashion, Mobiles, Groceries..."
                aria-label="Search products"
                className="w-full rounded-lg bg-white text-slate-900 placeholder-slate-400 pl-4 pr-11 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 shadow-sm"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-md transition"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            <Link
              to="/products"
              className="px-3 py-2 rounded-lg text-sm font-medium text-indigo-50 hover:bg-white/10 transition"
            >
              Products
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold bg-amber-400 text-slate-950 hover:bg-amber-300 transition"
              >
                <ShieldCheck className="w-4 h-4" />
                Admin Panel
              </Link>
            )}

            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium hover:bg-white/10 transition"
                >
                  <User className="w-4 h-4" />
                  <span className="max-w-[110px] truncate">{user.username}</span>
                </Link>

                {!isAdmin && (
                  <Link
                    to="/cart"
                    aria-label="Shopping cart"
                    className="relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium hover:bg-white/10 transition"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    <span>Cart</span>
                    {cartCount > 0 && (
                      <span className="absolute -top-0.5 right-0 bg-amber-400 text-slate-950 text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center leading-none">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                )}
              </>
            ) : (
              <Link
                to="/auth"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-white text-indigo-600 hover:bg-indigo-50 transition shadow-sm"
              >
                Login
              </Link>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center gap-2">
            {isAuthenticated && !isAdmin && (
              <Link to="/cart" className="relative p-2 rounded-lg hover:bg-white/10">
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 bg-amber-400 text-slate-950 text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="p-2 rounded-lg hover:bg-white/10"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 pt-2 space-y-3 border-t border-white/15">
            <form onSubmit={handleSearch} role="search">
              <div className="relative">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-lg bg-white text-slate-900 pl-3 pr-10 py-2 text-sm focus:outline-none"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-indigo-600"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>
            <div className="flex flex-col gap-1">
              <Link
                to="/products"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-white/10 text-sm font-medium"
              >
                All Products
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg bg-amber-400 text-slate-950 text-sm font-semibold"
                >
                  Admin Panel
                </Link>
              )}
              {isAuthenticated ? (
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg hover:bg-white/10 text-sm font-medium"
                >
                  Profile ({user.username})
                </Link>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg bg-white text-indigo-600 text-sm font-semibold text-center"
                >
                  Login / Register
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

