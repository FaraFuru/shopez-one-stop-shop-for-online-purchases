import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Star,
  ShoppingCart,
  Zap,
  ShieldCheck,
  Truck,
  ArrowLeft,
  Minus,
  Plus,
  MessageSquare,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import CheckoutModal from '../../components/CheckoutModal';
import {
  formatCurrency,
  calculateDiscountedPrice,
  handleImageError,
} from '../../utils/format';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [buyNowOpen, setBuyNowOpen] = useState(false);

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
      setActiveImg(data.mainImg);
      setSelectedSize(data.sizes?.[0] || 'Free Size');
      setQuantity(1);
    } catch {
      toast.error('Product not found');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-[4/3] rounded-2xl bg-slate-200 animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 bg-slate-200 rounded w-3/4 animate-pulse" />
            <div className="h-24 bg-slate-200 rounded animate-pulse" />
            <div className="h-12 bg-slate-200 rounded w-1/2 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const images = Array.from(new Set([product.mainImg, ...(product.carousel || [])].filter(Boolean)));
  const unitPrice = calculateDiscountedPrice(product.price, product.discount);
  const isOutOfStock = product.stock <= 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add products to cart');
      navigate('/auth', { state: { from: `/product/${id}` } });
      return;
    }
    if (isAdmin) {
      toast.error('Admin accounts cannot place customer orders. Use a Customer account.');
      return;
    }
    await addToCart(product._id, selectedSize, quantity);
  };

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      toast.error('Please login to proceed to checkout');
      navigate('/auth', { state: { from: `/product/${id}` } });
      return;
    }
    if (isAdmin) {
      toast.error('Admin accounts cannot place customer orders. Use a Customer account.');
      return;
    }
    setBuyNowOpen(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to write a review');
      navigate('/auth', { state: { from: `/product/${id}` } });
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${product._id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment,
      });
      setProduct(data);
      setReviewComment('');
      toast.success('Review submitted! Thank you for your feedback.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to submit review'));
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Products
      </Link>

      {/* Main Product Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
            <img
              src={activeImg || product.mainImg}
              alt={product.title}
              onError={handleImageError}
              className="w-full h-full object-cover"
            />
            {product.discount > 0 && (
              <span className="absolute top-4 left-4 bg-rose-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow">
                {product.discount}% OFF
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImg(imgUrl)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                    activeImg === imgUrl
                      ? 'border-indigo-600 ring-2 ring-indigo-200'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.title} view ${idx + 1}`}
                    onError={handleImageError}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Purchase Controls */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                {product.category}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                {product.gender}
              </span>
              {isOutOfStock ? (
                <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700">
                  Out of Stock
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                  In Stock ({product.stock} available)
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {product.title}
            </h1>

            <div className="flex items-center gap-2 text-sm">
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(product.rating || 0) ? 'fill-amber-400' : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              <span className="font-bold text-slate-900">
                {Number(product.rating || 0).toFixed(1)}
              </span>
              <span className="text-slate-500">({product.numReviews || 0} customer reviews)</span>
            </div>

            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-3xl font-extrabold text-slate-900">
                {formatCurrency(unitPrice)}
              </span>
              {product.discount > 0 && (
                <>
                  <span className="text-lg text-slate-400 line-through">
                    {formatCurrency(product.price)}
                  </span>
                  <span className="text-sm font-bold text-emerald-600">
                    Save {formatCurrency(product.price - unitPrice)}
                  </span>
                </>
              )}
            </div>

            <p className="text-slate-600 text-sm leading-relaxed">{product.description}</p>

            {/* Size Selector */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Select Size
              </span>
              <div className="flex flex-wrap gap-2">
                {(product.sizes || ['Free Size']).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition ${
                      selectedSize === sz
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                        : 'border-slate-300 text-slate-700 hover:border-indigo-400'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector */}
            {!isOutOfStock && (
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Quantity
                </span>
                <div className="inline-flex items-center rounded-xl border border-slate-300 bg-slate-50">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 text-slate-700 hover:bg-slate-200/70 disabled:opacity-40 rounded-l-xl"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-5 font-bold text-sm text-slate-900">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= product.stock}
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="p-2.5 text-slate-700 hover:bg-slate-200/70 disabled:opacity-40 rounded-r-xl"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border-2 border-indigo-600 text-indigo-600 font-bold text-sm hover:bg-indigo-50 disabled:opacity-50 transition"
              >
                <ShoppingCart className="w-4 h-4" />
                Add to Cart
              </button>
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleBuyNow}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 disabled:opacity-50 transition shadow-sm"
              >
                <Zap className="w-4 h-4" />
                Buy Now ({formatCurrency(unitPrice * quantity)})
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-indigo-500 shrink-0" />
                <span>Free delivery on all orders</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Authentic & verified seller</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2 mb-6">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-extrabold text-slate-900">
              Customer Reviews ({product.reviews?.length || 0})
            </h2>
          </div>

          {!product.reviews || product.reviews.length === 0 ? (
            <p className="text-sm text-slate-500">
              No reviews yet. Be the first shopper to share your thoughts on this product!
            </p>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((rev) => (
                <article
                  key={rev._id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-slate-900">{rev.username}</span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-slate-600">{rev.comment}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Write a Review Form */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs h-fit">
          <h3 className="text-lg font-extrabold text-slate-900 mb-1">Write a Review</h3>
          <p className="text-xs text-slate-500 mb-5">
            Share your experience to help other ShopEZ customers make informed decisions.
          </p>

          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Your Rating
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((starVal) => (
                  <button
                    key={starVal}
                    type="button"
                    aria-label={`Rate ${starVal} stars`}
                    onClick={() => setReviewRating(starVal)}
                    className="p-1 rounded hover:scale-110 transition"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        starVal <= reviewRating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm font-bold text-slate-700">{reviewRating}/5</span>
              </div>
            </div>

            <div>
              <label htmlFor="review-comment" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Comment
              </label>
              <textarea
                id="review-comment"
                rows={4}
                required
                placeholder="What did you like or dislike about this product?"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 disabled:opacity-60 transition"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </section>

      <CheckoutModal
        isOpen={buyNowOpen}
        onClose={() => setBuyNowOpen(false)}
        mode="buy-now"
        buyNowItem={{
          productId: product._id,
          title: product.title,
          size: selectedSize,
          quantity,
          unitPrice,
          totalAmount: Math.round(unitPrice * quantity * 100) / 100,
        }}
        onOrderSuccess={loadProduct}
      />
    </div>
  );
}

