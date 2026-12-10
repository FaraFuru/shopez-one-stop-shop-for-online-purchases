import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import { handleImageError } from '../../utils/format';

const SIZE_OPTIONS = ['S', 'M', 'L', 'XL', 'Free Size'];
const GENDERS = ['Men', 'Women', 'Unisex'];

export default function AdminEditProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([
    'Fashion',
    'Electronics',
    'Mobiles',
    'Groceries',
    'Sports-Equipment',
  ]);
  const [loading, setLoading] = useState(true);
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
    stock: '0',
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [cfgRes, prodRes] = await Promise.all([
          api.get('/admin/config'),
          api.get(`/products/${id}`),
        ]);
        if (cfgRes.data?.categories?.length) setCategories(cfgRes.data.categories);

        const p = prodRes.data;
        const extras = (p.carousel || []).filter((u) => u !== p.mainImg);
        setForm({
          title: p.title || '',
          description: p.description || '',
          mainImg: p.mainImg || '',
          carousel1: extras[0] || '',
          carousel2: extras[1] || '',
          carousel3: extras[2] || '',
          sizes: p.sizes?.length ? p.sizes : ['Free Size'],
          gender: p.gender || 'Unisex',
          category: p.category || 'Fashion',
          price: String(p.price ?? ''),
          discount: String(p.discount ?? 0),
          stock: String(p.stock ?? 0),
        });
      } catch {
        toast.error('Product not found');
        navigate('/admin/products');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, navigate]);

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
    setSubmitting(true);
    try {
      const carousel = [form.mainImg, form.carousel1, form.carousel2, form.carousel3]
        .map((u) => u.trim())
        .filter(Boolean);

      await api.put(`/products/${id}`, {
        title: form.title,
        description: form.description,
        mainImg: form.mainImg,
        carousel,
        sizes: form.sizes.length ? form.sizes : ['Free Size'],
        gender: form.gender,
        category: form.category,
        price: Number(form.price),
        discount: Number(form.discount) || 0,
        stock: Number(form.stock) || 0,
      });

      toast.success('Product updated successfully!');
      navigate('/admin/products');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update product'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="h-96 rounded-3xl bg-slate-900 border border-slate-800 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-4">
          <Pencil className="w-6 h-6 text-amber-400" />
          <div>
            <h1 className="text-2xl font-extrabold text-white">Update Product</h1>
            <p className="text-xs text-slate-400">Edit pricing, inventory stock, or images</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-title" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Product Name *
              </label>
              <input
                id="edit-title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="edit-mainImg" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Thumbnail Image URL *
              </label>
              <input
                id="edit-mainImg"
                type="url"
                required
                value={form.mainImg}
                onChange={(e) => setForm({ ...form, mainImg: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {form.mainImg && (
            <div className="w-40 h-28 rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
              <img
                src={form.mainImg}
                alt="Thumbnail preview"
                onError={handleImageError}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div>
            <label htmlFor="edit-desc" className="block text-xs font-semibold text-slate-300 mb-1.5">
              Product Description *
            </label>
            <textarea
              id="edit-desc"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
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
                <label htmlFor={`edit-${key}`} className="block text-xs font-semibold text-slate-400 mb-1.5">
                  {label}
                </label>
                <input
                  id={`edit-${key}`}
                  type="url"
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
            ))}
          </div>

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
                      name="edit-gender"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="edit-cat" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Category *
              </label>
              <select
                id="edit-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                {Array.from(new Set([...categories, form.category])).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="edit-price" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Price (USD) *
              </label>
              <input
                id="edit-price"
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
              <label htmlFor="edit-discount" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Discount (%)
              </label>
              <input
                id="edit-discount"
                type="number"
                min="0"
                max="95"
                value={form.discount}
                onChange={(e) => setForm({ ...form, discount: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="edit-stock" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Stock Quantity *
              </label>
              <input
                id="edit-stock"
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
              className="flex-1 py-2.5 px-5 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm hover:bg-amber-300 disabled:opacity-60 transition"
            >
              {submitting ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

