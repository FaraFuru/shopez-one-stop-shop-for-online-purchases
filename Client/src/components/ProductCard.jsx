import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import {
  formatCurrency,
  calculateDiscountedPrice,
  handleImageError,
} from '../utils/format';

export default function ProductCard({ product }) {
  const discountedPrice = calculateDiscountedPrice(product.price, product.discount);
  const isOutOfStock = product.stock <= 0;

  return (
    <Link
      to={`/product/${product._id}`}
      className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col"
    >
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <img
          src={product.mainImg}
          alt={product.title}
          onError={handleImageError}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {product.discount > 0 && (
          <span className="absolute top-3 left-3 bg-rose-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
            {product.discount}% OFF
          </span>
        )}

        {isOutOfStock ? (
          <span className="absolute top-3 right-3 bg-slate-900/85 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
            Out of Stock
          </span>
        ) : product.stock < 10 ? (
          <span className="absolute top-3 right-3 bg-amber-500 text-slate-950 text-xs font-bold px-2.5 py-1 rounded-full">
            Only {product.stock} left
          </span>
        ) : null}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
          <span className="font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
            {product.category}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {Number(product.rating || 0).toFixed(1)}
            <span className="text-slate-400">({product.numReviews || 0})</span>
          </span>
        </div>

        <h3 className="font-semibold text-slate-900 text-base line-clamp-1 group-hover:text-indigo-600 transition">
          {product.title}
        </h3>
        <p className="text-xs text-slate-500 mt-1 line-clamp-2 flex-1">
          {product.description}
        </p>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline gap-2 flex-wrap">
          <span className="text-lg font-extrabold text-slate-900">
            {formatCurrency(discountedPrice)}
          </span>
          {product.discount > 0 && (
            <span className="text-xs text-slate-400 line-through">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

