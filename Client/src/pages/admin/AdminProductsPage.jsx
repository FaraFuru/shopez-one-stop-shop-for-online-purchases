import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import FilterSidebar from '../../components/FilterSidebar';
import {
  formatCurrency,
  calculateDiscountedPrice,
  handleImageError,
} from '../../utils/format';

export default function AdminProductsPage() {
  const [categories, setCategories] = useState([
    'Fashion',
    'Electronics',
    'Mobiles',
    'Groceries',
    'Sports-Equipment',
  ]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedGenders, setSelectedGenders] = useState([]);
  const [sortBy, setSortBy] = useState('popular');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/config')
      .then((res) => {
        if (res.data?.categories?.length) setCategories(res.data.categories);
      })
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort: sortBy };
      if (selectedCategories.length) params.category = selectedCategories.join(',');
      if (selectedGenders.length) params.gender = selectedGenders.join(',');

      const { data } = await api.get('/products', { params });
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to fetch products'));
    } finally {
      setLoading(false);
    }
  }, [selectedCategories, selectedGenders, sortBy]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = async (product) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${product.title}"?`);
    if (!confirmed) return;

    try {
      await api.delete(`/products/${product._id}`);
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      toast.success('Product deleted');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete product'));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white">All Products ({products.length})</h1>
          <p className="text-sm text-slate-400">Manage catalog listings, pricing, discounts, and stock</p>
        </div>
        <Link
          to="/admin/new-product"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm hover:bg-amber-300 transition"
        >
          <PlusCircle className="w-4 h-4" />
          New Product
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-64 shrink-0">
          <FilterSidebar
            dark
            categories={categories}
            selectedCategories={selectedCategories}
            selectedGenders={selectedGenders}
            sortBy={sortBy}
            onToggleCategory={(c) =>
              setSelectedCategories((prev) =>
                prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
              )
            }
            onToggleGender={(g) =>
              setSelectedGenders((prev) =>
                prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
              )
            }
            onSortChange={setSortBy}
            onClearFilters={() => {
              setSelectedCategories([]);
              setSelectedGenders([]);
              setSortBy('popular');
            }}
          />
        </div>

        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-80 rounded-2xl bg-slate-900 border border-slate-800 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-400">
              No products match the selected filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => {
                const discounted = calculateDiscountedPrice(product.price, product.discount);
                return (
                  <article
                    key={product._id}
                    className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-[4/3] bg-slate-950">
                      <img
                        src={product.mainImg}
                        alt={product.title}
                        onError={handleImageError}
                        className="w-full h-full object-cover"
                      />
                      <span
                        className={`absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-full ${
                          product.stock < 10
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-950/85 text-emerald-400'
                        }`}
                      >
                        Stock: {product.stock}
                      </span>
                    </div>

                    <div className="p-4 flex flex-col flex-1 gap-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-indigo-400 font-semibold">{product.category}</span>
                        <span className="text-slate-400">{product.gender}</span>
                      </div>
                      <h2 className="font-bold text-white line-clamp-1">{product.title}</h2>
                      <p className="text-xs text-slate-400 line-clamp-2 flex-1">
                        {product.description}
                      </p>

                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-extrabold text-white">
                          {formatCurrency(discounted)}
                        </span>
                        {product.discount > 0 && (
                          <>
                            <span className="text-xs text-slate-500 line-through">
                              {formatCurrency(product.price)}
                            </span>
                            <span className="text-xs font-bold text-emerald-400">
                              ({product.discount}% off)
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex gap-2 pt-2 border-t border-slate-800">
                        <Link
                          to={`/admin/update-product/${product._id}`}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-amber-400/50 text-amber-400 text-xs font-bold hover:bg-amber-400/10 transition"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Update
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-rose-500/40 text-rose-400 text-xs font-bold hover:bg-rose-500/10 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

