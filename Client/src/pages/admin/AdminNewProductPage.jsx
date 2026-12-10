import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import { handleImageError } from '../../utils/format';

const SIZE_OPTIONS = ['S', 'M', 'L', 'XL', 'Free Size'];
const GENDERS = ['Men', 'Women', 'Unisex'];

export default function AdminNewProductPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([
    'Fashion',
    'Electronics',
    'Mobiles',
    'Groceries',
    'Sports-Equipment',
  ]);
  const [useNewCategory, setUseNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    mainImg: '',
    carousel1: '',
    carousel2: '',
    carousel3: '',
    sizes: ['Free Size'],
    gender: 'Unisex',
    category: 'Fashion',
    price: '',
    discount: '0',
    stock: '25',
  });

  useEffect(() => {
    api
      .get('/admin/config')
      .then((res) => {
        if (res.data?.categories?.length) {
          setCategories(res.data.categories);
          setForm((prev) => ({ ...prev, category: res.data.categories[0] }));
        }
      })
      .catch(() => {});
  }, []);

  const toggleSize = (sz) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(sz)
        ? prev.sizes.filter((s) => s !== sz)
        : [...prev.sizes, sz],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const chosenCategory = useNewCategory ? newCategoryName.trim() : form.category;
    if (!chosenCategory) {
      toast.error('Please specify a product category');
      return;
    }

    setSubmitting(true);
    try {
      const carousel = [form.mainImg, form.carousel1, form.carousel2, form.carousel3]
        .map((u) => u.trim())
        .filter(Boolean);

      await api.post('/products', {
        title: form.title,
        description: form.description,
        mainImg: form.mainImg,
        carousel,
        sizes: form.sizes.length ? form.sizes : ['Free Size'],
        gender: form.gender,
        category: chosenCategory,
        price: Number(form.price),
        discount: Number(form.discount) || 0,
        stock: Number(form.stock) || 0,
      });

      toast.success('Product created successfully!');
      navigate('/admin/products');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to create product'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-4">
          <PlusCircle className="w-6 h-6 text-amber-400" />
          <div>
            <h1 className="text-2xl font-extrabold text-white">New Product</h1>
            <p className="text-xs text-slate-400">Add a new item to the ShopEZ catalog</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prod-title" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Product Name *
              </label>
              <input
                id="prod-title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Wireless Gaming Mouse"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-mainImg" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Thumbnail Image URL *
              </label>
              <input
                id="prod-mainImg"
                type="url"
                required
                value={form.mainImg}
                onChange={(e) => setForm({ ...form, mainImg: e.target.value })}
                placeholder="https://images.unsplash.com/..."
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {form.mainImg && (
            <div className="w-40 h-28 rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
              <img
                src={form.mainImg}
                alt="Live thumbnail preview"
                onError={handleImageError}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div>
            <label htmlFor="prod-desc" className="block text-xs font-semibold text-slate-300 mb-1.5">
              Product Description *
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Detailed product features, materials, and specifications..."
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { key: 'carousel1', label: 'Add-on Image 1 URL' },
              { key: 'carousel2', label: 'Add-on Image 2 URL' },
              { key: 'carousel3', label: 'Add-on Image 3 URL' },
            ].map(({ key, label }) => (
              <div key={key}>
                <label htmlFor={key} className="block text-xs font-semibold text-slate-400 mb-1.5">
                  {label}
                </label>
                <input
                  id={key}
                  type="url"
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  placeholder="Optional image URL"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
            ))}
          </div>

          {/* Sizes & Gender */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <fieldset>
              <legend className="text-xs font-semibold text-slate-300 mb-2">Available Sizes</legend>
              <div className="flex flex-wrap gap-3">
                {SIZE_OPTIONS.map((sz) => (
                  <label key={sz} className="flex items-center gap-1.5 text-sm text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.sizes.includes(sz)}
                      onChange={() => toggleSize(sz)}
                      className="accent-indigo-500 w-4 h-4"
                    />
                    <span>{sz}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-xs font-semibold text-slate-300 mb-2">Gender</legend>
              <div className="flex flex-wrap gap-4">
                {GENDERS.map((g) => (
                  <label key={g} className="flex items-center gap-1.5 text-sm text-slate-200 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      value={g}
                      checked={form.gender === g}
                      onChange={() => setForm({ ...form, gender: g })}
                      className="accent-indigo-500 w-4 h-4"
                    />
                    <span>{g}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          {/* Category, Price, Discount, Stock */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="prod-category" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Category *
              </label>
              <select
                id="prod-category"
                value={useNewCategory ? '__new__' : form.category}
                onChange={(e) => {
                  if (e.target.value === '__new__') {
                    setUseNewCategory(true);
                  } else {
                    setUseNewCategory(false);
                    setForm({ ...form, category: e.target.value });
                  }
                }}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__new__">+ Add New Category</option>
              </select>
              {useNewCategory && (
                <input
                  type="text"
                  required
                  placeholder="New category name"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="mt-2 w-full rounded-xl bg-slate-950 border border-amber-400 px-3 py-2 text-xs text-white focus:outline-none"
                />
              )}
            </div>

            <div>
              <label htmlFor="prod-price" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Price (USD) *
              </label>
              <input
                id="prod-price"
                type="number"
                min="1"
                step="0.01"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-discount" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Discount (%)
              </label>
              <input
                id="prod-discount"
                type="number"
                min="0"
                max="95"
                value={form.discount}
                onChange={(e) => setForm({ ...form, discount: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-stock" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Stock Quantity *
              </label>
              <input
                id="prod-stock"
                type="number"
                min="0"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-3 flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/admin/products')}
              className="px-5 py-2.5 rounded-xl border border-slate-700 text-slate-300 font-semibold text-sm hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 px-5 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-500 disabled:opacity-60 transition"
            >
              {submitting ? 'Creating Product...' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

