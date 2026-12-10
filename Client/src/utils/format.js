export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
};

export const calculateDiscountedPrice = (price, discount = 0) => {
  const p = Number(price) || 0;
  const d = Number(discount) || 0;
  return Math.round(p * (1 - d / 100) * 100) / 100;
};

export const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#e2e8f0"/>
      <g fill="#64748b" font-family="Inter, Arial, sans-serif" text-anchor="middle">
        <rect x="330" y="210" width="140" height="110" rx="16" fill="none" stroke="#64748b" stroke-width="6"/>
        <circle cx="372" cy="248" r="12" fill="#64748b"/>
        <path d="M342 308 L388 265 L420 292 L442 272 L462 308 Z" fill="#94a3b8"/>
        <text x="400" y="365" font-size="22" font-weight="600">ShopEZ Product Image</text>
      </g>
    </svg>`
  );

export const handleImageError = (e) => {
  if (e.currentTarget.dataset.fallbackApplied) return;
  e.currentTarget.dataset.fallbackApplied = 'true';
  e.currentTarget.src = FALLBACK_IMAGE;
};

export const CATEGORY_IMAGES = {
  Fashion:
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80',
  Electronics:
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
  Mobiles:
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
  Groceries:
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80',
  'Sports-Equipment':
    'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=600&q=80',
};

