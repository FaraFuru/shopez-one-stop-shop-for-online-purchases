import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

const formatDate = (daysOffset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
};

const computeFinalPrice = (price, discount, quantity) => {
  const unitPrice = Math.round(price * (1 - (discount || 0) / 100) * 100) / 100;
  return Math.round(unitPrice * quantity * 100) / 100;
};

const validateShippingFields = ({ name, email, mobile, address, pincode, paymentMethod }) => {
  if (!name || !email || !mobile || !address || !pincode || !paymentMethod) {
    return 'All shipping and payment fields (name, email, mobile, address, pincode, paymentMethod) are required';
  }
  const allowedMethods = ['COD', 'Credit/Debit Card', 'UPI', 'Netbanking'];
  if (!allowedMethods.includes(paymentMethod)) {
    return `Invalid payment method. Must be one of: ${allowedMethods.join(', ')}`;
  }
  return null;
};

// @desc    Direct Buy Now (single product order)
// @route   POST /api/orders/buy-now
// @access  Private
export const buyNowOrder = async (req, res, next) => {
  try {
    const {
      productId,
      size,
      quantity = 1,
      name,
      email,
      mobile,
      address,
      pincode,
      paymentMethod,
    } = req.body;

    const validationError = validateShippingFields({
      name,
      email,
      mobile,
      address,
      pincode,
      paymentMethod,
    });
    if (validationError) {
      res.status(400);
      throw new Error(validationError);
    }

    const qty = Number(quantity);
    if (!productId || !Number.isInteger(qty) || qty < 1) {
      res.status(400);
      throw new Error('Valid productId and positive integer quantity are required');
    }

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (product.stock < qty) {
      res.status(400);
      throw new Error(`Insufficient stock for "${product.title}". Available: ${product.stock}`);
    }

    // Deduct stock atomically
    const updatedProduct = await Product.findOneAndUpdate(
      { _id: product._id, stock: { $gte: qty } },
      { $inc: { stock: -qty } },
      { new: true }
    );

    if (!updatedProduct) {
      res.status(400);
      throw new Error(`Insufficient stock for "${product.title}"`);
    }

    const order = await Order.create({
      userId: req.user._id,
      productId: product._id,
      name: name.trim(),
      email: email.trim(),
      mobile: mobile.trim(),
      address: address.trim(),
      pincode: pincode.trim(),
      title: product.title,
      description: product.description,
      mainImg: product.mainImg,
      size: size || product.sizes[0] || 'Free Size',
      quantity: qty,
      price: product.price,
      discount: product.discount,
      finalPrice: computeFinalPrice(product.price, product.discount, qty),
      paymentMethod,
      orderDate: formatDate(0),
      deliveryDate: formatDate(5),
      orderStatus: 'order placed',
    });

    res.status(201).json({ message: 'Order placed successfully', orders: [order] });
  } catch (error) {
    next(error);
  }
};

// @desc    Place order for all items in user's cart (all-or-nothing stock validation)
// @route   POST /api/orders/place-cart-order
// @access  Private
export const placeCartOrder = async (req, res, next) => {
  try {
    const { name, email, mobile, address, pincode, paymentMethod } = req.body;

    const validationError = validateShippingFields({
      name,
      email,
      mobile,
      address,
      pincode,
      paymentMethod,
    });
    if (validationError) {
      res.status(400);
      throw new Error(validationError);
    }

    const cartItems = await Cart.find({ userId: req.user._id });
    if (cartItems.length === 0) {
      res.status(400);
      throw new Error('Your cart is empty');
    }

    // Step 1: Aggregate requested quantity per productId for ALL-OR-NOTHING stock check
    const requestedByProduct = new Map();
    for (const item of cartItems) {
      const pid = item.productId.toString();
      requestedByProduct.set(pid, (requestedByProduct.get(pid) || 0) + item.quantity);
    }

    const productIds = Array.from(requestedByProduct.keys());
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map((p) => [p._id.toString(), p]));

    const stockErrors = [];
    for (const [pid, totalRequested] of requestedByProduct.entries()) {
      const product = productMap.get(pid);
      if (!product) {
        stockErrors.push('One of the products in your cart is no longer available');
      } else if (product.stock < totalRequested) {
        stockErrors.push(
          `"${product.title}" only has ${product.stock} left in stock (requested ${totalRequested})`
        );
      }
    }

    if (stockErrors.length > 0) {
      res.status(400);
      throw new Error(`Cannot complete checkout: ${stockErrors.join('; ')}`);
    }

    // Step 2: Deduct stock for every product; rollback if any concurrent deduction fails
    const deducted = [];
    try {
      for (const [pid, totalRequested] of requestedByProduct.entries()) {
        const updated = await Product.findOneAndUpdate(
          { _id: pid, stock: { $gte: totalRequested } },
          { $inc: { stock: -totalRequested } },
          { new: true }
        );
        if (!updated) {
          throw new Error(`Insufficient stock for "${productMap.get(pid)?.title || pid}"`);
        }
        deducted.push({ pid, qty: totalRequested });
      }
    } catch (deductError) {
      // Rollback any already-deducted stock
      for (const item of deducted) {
        await Product.findByIdAndUpdate(item.pid, { $inc: { stock: item.qty } });
      }
      res.status(400);
      throw deductError;
    }

    // Step 3: Create orders using fresh DB prices & clear cart
    const orderDate = formatDate(0);
    const deliveryDate = formatDate(5);

    const orderDocs = cartItems.map((item) => {
      const product = productMap.get(item.productId.toString());
      return {
        userId: req.user._id,
        productId: product._id,
        name: name.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        address: address.trim(),
        pincode: pincode.trim(),
        title: product.title,
        description: product.description,
        mainImg: product.mainImg,
        size: item.size,
        quantity: item.quantity,
        price: product.price,
        discount: product.discount,
        finalPrice: computeFinalPrice(product.price, product.discount, item.quantity),
        paymentMethod,
        orderDate,
        deliveryDate,
        orderStatus: 'order placed',
      };
    });

    const createdOrders = await Order.insertMany(orderDocs);
    await Cart.deleteMany({ userId: req.user._id });

    res.status(201).json({
      message: 'Cart order placed successfully',
      orders: createdOrders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's orders
// @route   GET /api/orders/my-orders
// @access  Private
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel own order (auto-restore product stock)
// @route   PUT /api/orders/:id/cancel
// @access  Private
export const cancelMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (order.orderStatus === 'cancelled') {
      res.status(400);
      throw new Error('Order is already cancelled');
    }

    if (order.orderStatus === 'delivered') {
      res.status(400);
      throw new Error('Delivered orders cannot be cancelled');
    }

    order.orderStatus = 'cancelled';
    await order.save();

    if (order.productId) {
      await Product.findByIdAndUpdate(order.productId, { $inc: { stock: order.quantity } });
    }

    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Admin
export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (Admin — auto-restore stock if moved to cancelled)
// @route   PUT /api/orders/:id/status
// @access  Admin
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus } = req.body;
    const allowedStatuses = ['order placed', 'in-transit', 'delivered', 'cancelled'];

    if (!allowedStatuses.includes(orderStatus)) {
      res.status(400);
      throw new Error(`Invalid status. Must be one of: ${allowedStatuses.join(', ')}`);
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    const prevStatus = order.orderStatus;
    if (prevStatus === orderStatus) {
      return res.status(200).json(order);
    }

    if (prevStatus === 'cancelled' && orderStatus !== 'cancelled') {
      res.status(400);
      throw new Error('Cancelled orders cannot be reopened');
    }

    order.orderStatus = orderStatus;
    await order.save();

    if (prevStatus !== 'cancelled' && orderStatus === 'cancelled' && order.productId) {
      await Product.findByIdAndUpdate(order.productId, { $inc: { stock: order.quantity } });
    }

    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};

