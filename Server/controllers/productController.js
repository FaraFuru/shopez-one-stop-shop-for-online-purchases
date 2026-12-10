import Product from '../models/Product.js';
import Admin from '../models/Admin.js';

// @desc    Fetch products with search, category, gender, sort
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res, next) => {
  try {
    const { search, category, gender, sort } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { category: regex }];
    }

    if (category && category.trim()) {
      const categories = category
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      if (categories.length > 0) {
        filter.category = { $in: categories };
      }
    }

    if (gender && gender.trim()) {
      const genders = gender
        .split(',')
        .map((g) => g.trim())
        .filter(Boolean);
      if (genders.length > 0) {
        filter.gender = { $in: genders };
      }
    }

    let sortOption = { rating: -1, numReviews: -1, createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    else if (sort === 'price_desc') sortOption = { price: -1 };
    else if (sort === 'discount') sortOption = { discount: -1 };
    else if (sort === 'newest') sortOption = { createdAt: -1 };

    let products = await Product.find(filter).sort(sortOption);

    // For price sorting, sort by effective discounted price for best UX
    if (sort === 'price_asc' || sort === 'price_desc') {
      products = products.sort((a, b) => {
        const priceA = a.price * (1 - (a.discount || 0) / 100);
        const priceB = b.price * (1 - (b.discount || 0) / 100);
        return sort === 'price_asc' ? priceA - priceB : priceB - priceA;
      });
    }

    res.status(200).json(products);
  } catch (error) {
    next(error);
  }
};

// @desc    Fetch single product by ID
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    res.status(200).json(product);
  } catch (error) {
    next(error);
  }
};

// @desc    Create new product
// @route   POST /api/products
// @access  Admin
export const createProduct = async (req, res, next) => {
  try {
    const {
      title,
      description,
      mainImg,
      carousel,
      sizes,
      category,
      gender,
      price,
      discount,
      stock,
    } = req.body;

    if (!title || !description || !mainImg || !category || price === undefined) {
      res.status(400);
      throw new Error('Title, description, main image, category, and price are required');
    }

    const cleanCarousel = Array.isArray(carousel)
      ? carousel.map((u) => String(u).trim()).filter(Boolean)
      : [];
    if (!cleanCarousel.includes(mainImg.trim())) {
      cleanCarousel.unshift(mainImg.trim());
    }

    const cleanSizes =
      Array.isArray(sizes) && sizes.length > 0 ? sizes : ['Free Size'];

    const product = await Product.create({
      title: title.trim(),
      description: description.trim(),
      mainImg: mainImg.trim(),
      carousel: cleanCarousel,
      sizes: cleanSizes,
      category: category.trim(),
      gender: ['Men', 'Women', 'Unisex'].includes(gender) ? gender : 'Unisex',
      price: Number(price),
      discount: Number(discount) || 0,
      stock: stock !== undefined ? Number(stock) : 50,
    });

    // Ensure new category is added to Admin config categories
    let adminDoc = await Admin.findOne();
    if (!adminDoc) {
      adminDoc = await Admin.create({});
    }
    if (!adminDoc.categories.includes(product.category)) {
      adminDoc.categories.push(product.category);
      await adminDoc.save();
    }

    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Admin
export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const {
      title,
      description,
      mainImg,
      carousel,
      sizes,
      category,
      gender,
      price,
      discount,
      stock,
    } = req.body;

    if (title !== undefined) product.title = title.trim();
    if (description !== undefined) product.description = description.trim();
    if (mainImg !== undefined) product.mainImg = mainImg.trim();
    if (Array.isArray(carousel)) {
      const cleaned = carousel.map((u) => String(u).trim()).filter(Boolean);
      if (product.mainImg && !cleaned.includes(product.mainImg)) {
        cleaned.unshift(product.mainImg);
      }
      product.carousel = cleaned;
    }
    if (Array.isArray(sizes) && sizes.length > 0) product.sizes = sizes;
    if (category !== undefined && category.trim()) product.category = category.trim();
    if (['Men', 'Women', 'Unisex'].includes(gender)) product.gender = gender;
    if (price !== undefined) product.price = Number(price);
    if (discount !== undefined) product.discount = Number(discount);
    if (stock !== undefined) product.stock = Math.max(0, Number(stock));

    const updated = await product.save();

    let adminDoc = await Admin.findOne();
    if (adminDoc && !adminDoc.categories.includes(updated.category)) {
      adminDoc.categories.push(updated.category);
      await adminDoc.save();
    }

    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Admin
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    await product.deleteOne();
    res.status(200).json({ message: 'Product deleted successfully', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

// @desc    Add or update product review
// @route   POST /api/products/:id/reviews
// @access  Private
export const addProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const numericRating = Number(rating);

    if (!numericRating || numericRating < 1 || numericRating > 5) {
      res.status(400);
      throw new Error('Rating must be a number between 1 and 5');
    }

    if (!comment || !comment.trim()) {
      res.status(400);
      throw new Error('Review comment is required');
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const existingIndex = product.reviews.findIndex(
      (r) => r.userId.toString() === req.user._id.toString()
    );

    if (existingIndex >= 0) {
      product.reviews[existingIndex].rating = numericRating;
      product.reviews[existingIndex].comment = comment.trim();
      product.reviews[existingIndex].username = req.user.username;
    } else {
      product.reviews.push({
        userId: req.user._id,
        username: req.user.username,
        rating: numericRating,
        comment: comment.trim(),
      });
    }

    product.numReviews = product.reviews.length;
    product.rating =
      Math.round(
        (product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.numReviews) * 10
      ) / 10;

    await product.save();
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

