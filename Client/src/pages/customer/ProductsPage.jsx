import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X, PackageSearch } from 'lucide-react';
import api from '../../services/api';
import FilterSidebar from '../../components/FilterSidebar';
import ProductCard from '../../components/ProductCard';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([
    'Fashion',
    'Electronics',
    'Mobiles',
    'Groceries',
    'Sports-Equipment',
  ]);
  const [selectedCategories, setSelectedCategories] = useState(() => {
    const cat = searchParams.get('category');
    return cat ? cat.split(',').filter(Boolean) : [];
  });
  const [selectedGenders, setSelectedGenders] = useState(() => {
    const g = searchParams.get('gender');
    return g ? g.split(',').filter(Boolean) : [];
  });
  const [sortBy, setSortBy] = useState(() => searchParams.get('sort') || 'popular');
  const searchQuery = searchParams.get('search') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sync URL query params when user clicks Navbar search or category link
  useEffect(() => {
    const cat = searchParams.get('category');
    setSelectedCategories(cat ? cat.split(',').filter(Boolean) : []);
    const gen = searchParams.get('gender');
    setSelectedGenders(gen ? gen.split(',').filter(Boolean) : []);
    setSortBy(searchParams.get('sort') || 'popular');
  }, [searchParams]);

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
      const params = {};
      if (searchQuery) params.search = searchQuery;
      if (selectedCategories.length) params.category = selectedCategories.join(',');
      if (selectedGenders.length) params.gender = selectedGenders.join(',');
      if (sortBy) params.sort = sortBy;

      const { data } = await api.get('/products', { params });
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategories, selectedGenders, sortBy]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateUrlParams = (nextCats, nextGenders, nextSort, nextSearch = searchQuery) => {
    const next = new URLSearchParams();
    if (nextSearch) next.set('search', nextSearch);
    if (nextCats.length) next.set('category', nextCats.join(','));
    if (nextGenders.length) next.set('gender', nextGenders.join(','));
    if (nextSort && nextSort !== 'popular') next.set('sort', nextSort);
    setSearchParams(next);
  };

  const handleToggleCategory = (cat) => {
    const next = selectedCategories.includes(cat)
      ? selectedCategories.filter((c) => c !== cat)
      : [...selectedCategories, cat];
    updateUrlParams(next, selectedGenders, sortBy);
  };

  const handleToggleGender = (gender) => {
    const next = selectedGenders.includes(gender)
      ? selectedGenders.filter((g) => g !== gender)
      : [...selectedGenders, gender];
    updateUrlParams(selectedCategories, next, sortBy);
  };

  const handleSortChange = (nextSort) => {
    updateUrlParams(selectedCategories, selectedGenders, nextSort);
  };

  const handleClearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const handleClearSearch = () => {
    updateUrlParams(selectedCategories, selectedGenders, sortBy, '');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full lg:w-64 shrink-0">
          <FilterSidebar
            categories={categories}
            selectedCategories={selectedCategories}
            selectedGenders={selectedGenders}
            sortBy={sortBy}
            onToggleCategory={handleToggleCategory}
            onToggleGender={handleToggleGender}
            onSortChange={handleSortChange}
            onClearFilters={handleClearFilters}
          />
        </div>

        {/* Main Catalog */}
        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">All Products</h1>
              <p className="text-sm text-slate-500 mt-0.5">
                {loading ? 'Loading products...' : `Showing ${products.length} product(s)`}
              </p>
            </div>

            {searchQuery && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold">
                <Search className="w-3.5 h-3.5" />
                <span>Search: &ldquo;{searchQuery}&rdquo;</span>
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search query"
                  className="hover:text-indigo-950"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-80 rounded-2xl bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
              <PackageSearch className="w-12 h-12 text-slate-400 mx-auto" />
              <h2 className="text-lg font-bold text-slate-900">No products found</h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Try adjusting your search keywords or clearing some active filters.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

