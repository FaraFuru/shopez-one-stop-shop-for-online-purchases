import { SlidersHorizontal, RotateCcw } from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'popular', label: 'Popular' },
  { value: 'price_asc', label: 'Price (Low to High)' },
  { value: 'price_desc', label: 'Price (High to Low)' },
  { value: 'discount', label: 'Highest Discount' },
];

const GENDERS = ['Men', 'Women', 'Unisex'];

export default function FilterSidebar({
  categories = [],
  selectedCategories = [],
  selectedGenders = [],
  sortBy = 'popular',
  onToggleCategory,
  onToggleGender,
  onSortChange,
  onClearFilters,
  dark = false,
}) {
  const hasFilters =
    selectedCategories.length > 0 || selectedGenders.length > 0 || sortBy !== 'popular';

  return (
    <aside
      className={`rounded-2xl border p-5 h-fit ${
        dark
          ? 'bg-slate-900 border-slate-800 text-slate-100'
          : 'bg-white border-slate-200 text-slate-900 shadow-xs'
      }`}
    >
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-current/10">
        <div className="flex items-center gap-2 font-bold text-base">
          <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
          <span>Filters</span>
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-md transition ${
              dark
                ? 'text-amber-400 hover:bg-slate-800'
                : 'text-indigo-600 hover:bg-indigo-50'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Sort By */}
      <fieldset className="mb-6">
        <legend
          className={`text-xs font-bold uppercase tracking-wider mb-2.5 ${
            dark ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          Sort By
        </legend>
        <div className="space-y-2">
          {SORT_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2.5 text-sm cursor-pointer select-none"
            >
              <input
                type="radio"
                name={dark ? 'admin-sort' : 'customer-sort'}
                value={opt.value}
                checked={sortBy === opt.value}
                onChange={() => onSortChange(opt.value)}
                className="accent-indigo-600 w-4 h-4"
              />
              <span className={dark ? 'text-slate-200' : 'text-slate-700'}>{opt.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Categories */}
      <fieldset className="mb-6">
        <legend
          className={`text-xs font-bold uppercase tracking-wider mb-2.5 ${
            dark ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          Categories
        </legend>
        <div className="space-y-2">
          {categories.map((cat) => (
            <label
              key={cat}
              className="flex items-center gap-2.5 text-sm cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(cat)}
                onChange={() => onToggleCategory(cat)}
                className="accent-indigo-600 w-4 h-4 rounded"
              />
              <span className={dark ? 'text-slate-200' : 'text-slate-700'}>{cat}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Gender */}
      <fieldset>
        <legend
          className={`text-xs font-bold uppercase tracking-wider mb-2.5 ${
            dark ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          Gender
        </legend>
        <div className="space-y-2">
          {GENDERS.map((g) => (
            <label
              key={g}
              className="flex items-center gap-2.5 text-sm cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={selectedGenders.includes(g)}
                onChange={() => onToggleGender(g)}
                className="accent-indigo-600 w-4 h-4 rounded"
              />
              <span className={dark ? 'text-slate-200' : 'text-slate-700'}>{g}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </aside>
  );
}

