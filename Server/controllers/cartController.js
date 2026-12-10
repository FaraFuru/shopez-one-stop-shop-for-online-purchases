import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

// @desc    Get logged-in user's cart items
// @route   GET /api/cart
// @access  Private
export const getCart = async (req, res, next) => {
  try {
    const items = await Cart.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(items);
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart (with total qty vs stock validation)
// @route   POST /api/cart
// @access  Private
export const addToCart = async (req, res, next) => {
  try {
    const { productId, size, quantity = 1 } = req.body;
    const addedQty = Number(quantity);

    if (!productId) {
      res.status(400);
      throw new Error('productId is required');
    }
    if (!Number.isInteger(addedQty) || addedQty < 1) {
      res.status(400);
      throw new Error('Quantity must be a positive integer');
    }

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    if (product.stock < 1) {
      res.status(400);
      throw new Error('This product is currently out of stock');
    }

    const selectedSize = size || product.sizes[0] || 'Free Size';

    // Check total existing quantity across all sizes of this product in user's cart
    const userProductItems = await Cart.find({
      userId: req.user._id,
      productId: product._id,
    });

    const totalExistingQty = userProductItems.reduce((sum, item) => sum + item.quantity, 0);
    if (totalExistingQty + addedQty > product.stock) {
      res.status(400);
      throw new Error(
        `Insufficient stock. Only ${product.stock} available (${totalExistingQty} already in your cart).`
      );
    }

    const existingSameSize = userProductItems.find((item) => item.size === selectedSize);

    if (existingSameSize) {
      existingSameSize.quantity += addedQty;
      existingSameSize.price = product.price;
      existingSameSize.discount = product.discount;
      await existingSameSize.save();
      return res.status(200).json(existingSameSize);
    }

    const cartItem = await Cart.create({
      userId: req.user._id,
      productId: product._id,
      title: product.title,
      description: product.description,
      mainImg: product.mainImg,
      size: selectedSize,
      quantity: addedQty,
      price: product.price,
      discount: product.discount,
    });

    res.status(201).json(cartItem);
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity (with stock validation)
// @route   PUT /api/cart/:id
// @access  Private
export const updateCartItem = async (req, res, next) => {
  try {
    const newQty = Number(req.body.quantity);
    if (!Number.isInteger(newQty) || newQty < 1) {
      res.status(400);
      throw new Error('Quantity must be at least 1');
    }

    const cartItem = await Cart.findOne({ _id: req.params.id, userId: req.user._id });
    if (!cartItem) {
      res.status(404);
      throw new Error('Cart item not found');
    }

    const product = await Product.findById(cartItem.productId);
    if (!product) {
      res.status(404);
      throw new Error('Associated product no longer exists');
    }

    const otherSizeItems = await Cart.find({
      userId: req.user._id,
      productId: cartItem.productId,
      _id: { $ne: cartItem._id },
    });
    const otherSizeQty = otherSizeItems.reduce((sum, item) => sum + item.quantity, 0);

    if (otherSizeQty + newQty > product.stock) {
      res.status(400);
      throw new Error(`Only ${product.stock} unit(s) available in stock`);
    }

    cartItem.quantity = newQty;
    cartItem.price = product.price;
    cartItem.discount = product.discount;
    const updated = await cartItem.save();

    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:id
// @access  Private
export const removeCartItem = async (req, res, next) => {
  try {
    const cartItem = await Cart.findOne({ _id: req.params.id, userId: req.user._id });
    if (!cartItem) {
      res.status(404);
      throw new Error('Cart item not found');
    }
    await cartItem.deleteOne();
    res.status(200).json({ message: 'Item removed from cart', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

