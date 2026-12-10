import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Tag, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import ProductCard from '../../components/ProductCard';
import { CATEGORY_IMAGES, handleImageError } from '../../utils/format';

export default function HomePage() {
  const [config, setConfig] = useState({
    banner: '',
    categories: ['Fashion', 'Electronics', 'Mobiles', 'Groceries', 'Sports-Equipment'],
  });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [cfgRes, prodRes] = await Promise.all([
          api.get('/admin/config'),
          api.get('/products'),
        ]);
        if (cfgRes.data) setConfig(cfgRes.data);
        if (Array.isArray(prodRes.data)) setProducts(prodRes.data);
      } catch (error) {
        console.error('Failed to load home data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const recommendedProducts = [...products]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.discount || 0) - (a.discount || 0))
    .slice(0, 4);

  const featuredProducts = products.slice(0, 8);

  return (
    <div className="space-y-12">
      {/* Dynamic Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="relative rounded-3xl overflow-hidden bg-slate-900 min-h-[280px] sm:min-h-[360px] flex items-center shadow-xl">
          {config.banner && (
            <img
              src={config.banner}
              alt="ShopEZ Seasonal Sale Banner"
              onError={handleImageError}
              className="absolute inset-0 w-full h-full object-cover opacity-50"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-950/90 via-indigo-900/70 to-transparent" />
          <div className="relative z-10 p-8 sm:p-12 max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold uppercase tracking-wider">
              <Tag className="w-3.5 h-3.5" />
              Super Sale — Up to 35% Off
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight">
              Your One-Stop Destination for Effortless Online Shopping
            </h1>
            <p className="text-indigo-100 text-sm sm:text-base max-w-xl">
              Discover curated fashion, flagship electronics, daily essentials, and sports gear with
              authentic reviews and instant order confirmation.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm hover:bg-amber-300 transition shadow-md"
              >
                Shop Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/products?sort=discount"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/15 backdrop-blur-xs text-white font-semibold text-sm hover:bg-white/25 transition border border-white/20"
              >
                Explore Best Deals
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Value Props Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: Truck, title: 'Fast Tracked Delivery', desc: 'Estimated 5-day doorstep delivery on all orders' },
            { icon: ShieldCheck, title: '100% Secure Checkout', desc: 'Verified pricing & protected payment options' },
            { icon: RefreshCw, title: 'Easy Order Cancellation', desc: 'Instant cancellation & stock protection from Profile' },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-center gap-3.5 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs"
            >
              <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">{title}</h2>
                <p className="text-xs text-slate-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Shop by Category</h2>
            <p className="text-sm text-slate-500 mt-0.5">Browse curated collections across our top departments</p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
          >
            All Categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {(config.categories || []).slice(0, 5).map((cat) => (
            <Link
              key={cat}
              to={`/products?category=${encodeURIComponent(cat)}`}
              className="group relative rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-xs hover:shadow-md transition"
            >
              <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                <img
                  src={
                    CATEGORY_IMAGES[cat] ||
                    products.find((p) => p.category === cat)?.mainImg ||
                    ''
                  }
                  alt={cat}
                  onError={handleImageError}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-3 text-center">
                <span className="font-bold text-sm text-slate-800 group-hover:text-indigo-600 transition">
                  {cat}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recommended for You */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Recommended for You</h2>
              <p className="text-sm text-slate-500">Top-rated picks loved by ShopEZ shoppers</p>
            </div>
          </div>
          <Link
            to="/products?sort=popular"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
          >
            See More <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-80 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendedProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Featured / Trending Catalog */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Trending Products</h2>
            <p className="text-sm text-slate-500">Explore our latest arrivals and bestsellers</p>
          </div>
          <Link
            to="/products"
            className="px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 font-semibold text-sm hover:bg-indigo-100 transition inline-flex items-center gap-1.5"
          >
            View All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}

