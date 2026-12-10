import Admin from '../models/Admin.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

// @desc    Get public store config (banner + categories)
// @route   GET /api/admin/config
// @access  Public
export const getStoreConfig = async (req, res, next) => {
  try {
    let config = await Admin.findOne();
    if (!config) {
      config = await Admin.create({});
    }
    res.status(200).json(config);
  } catch (error) {
    next(error);
  }
};

// @desc    Update home page banner URL
// @route   PUT /api/admin/banner
// @access  Admin
export const updateBanner = async (req, res, next) => {
  try {
    const { banner } = req.body;
    if (!banner || !banner.trim()) {
      res.status(400);
      throw new Error('Banner URL is required');
    }

    let config = await Admin.findOne();
    if (!config) {
      config = await Admin.create({ banner: banner.trim() });
    } else {
      config.banner = banner.trim();
      await config.save();
    }

    res.status(200).json(config);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registered users with their order counts
// @route   GET /api/admin/users
// @access  Admin
export const getAllUsers = async (req, res, next) => {
  try {
    const [users, orderCounts] = await Promise.all([
      User.find({}).select('-password').sort({ createdAt: -1 }).lean(),
      Order.aggregate([{ $group: { _id: '$userId', count: { $sum: 1 } } }]),
    ]);

    const countMap = new Map(orderCounts.map((o) => [o._id.toString(), o.count]));

    const enrichedUsers = users.map((u) => ({
      ...u,
      orderCount: countMap.get(u._id.toString()) || 0,
    }));

    res.status(200).json(enrichedUsers);
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard analytics & KPI metrics
// @route   GET /api/admin/analytics
// @access  Admin
export const getAnalytics = async (req, res, next) => {
  try {
    const [totalUsers, products, orders] = await Promise.all([
      User.countDocuments({}),
      Product.find({}).lean(),
      Order.find({}).lean(),
    ]);

    const totalProducts = products.length;
    const totalOrders = orders.length;

    const nonCancelledOrders = orders.filter((o) => o.orderStatus !== 'cancelled');
    const totalRevenue =
      Math.round(nonCancelledOrders.reduce((sum, o) => sum + (o.finalPrice || 0), 0) * 100) / 100;
    const deliveredOrders = orders.filter((o) => o.orderStatus === 'delivered').length;

    const lowStockProducts = products
      .filter((p) => p.stock < 10)
      .sort((a, b) => a.stock - b.stock)
      .map((p) => ({
        _id: p._id,
        title: p.title,
        category: p.category,
        stock: p.stock,
        price: p.price,
      }));

    // Orders by status breakdown
    const statusBuckets = {
      'order placed': 0,
      'in-transit': 0,
      delivered: 0,
      cancelled: 0,
    };
    for (const o of orders) {
      if (statusBuckets[o.orderStatus] !== undefined) {
        statusBuckets[o.orderStatus] += 1;
      }
    }
    const ordersByStatus = Object.entries(statusBuckets).map(([status, count]) => ({
      status,
      count,
    }));

    // Products & Revenue by category
    const productCategoryMap = new Map(products.map((p) => [p._id.toString(), p.category]));
    const categoryStats = new Map();

    for (const p of products) {
      if (!categoryStats.has(p.category)) {
        categoryStats.set(p.category, { category: p.category, products: 0, revenue: 0 });
      }
      categoryStats.get(p.category).products += 1;
    }

    for (const o of nonCancelledOrders) {
      const cat = (o.productId && productCategoryMap.get(o.productId.toString())) || 'Other';
      if (!categoryStats.has(cat)) {
        categoryStats.set(cat, { category: cat, products: 0, revenue: 0 });
      }
      categoryStats.get(cat).revenue =
        Math.round((categoryStats.get(cat).revenue + (o.finalPrice || 0)) * 100) / 100;
    }

    const categoryBreakdown = Array.from(categoryStats.values());

    res.status(200).json({
      totalUsers,
      totalProducts,
      totalOrders,
      deliveredOrders,
      totalRevenue,
      lowStockProducts,
      ordersByStatus,
      productsByCategory: categoryBreakdown.map(({ category, products: count }) => ({
        category,
        count,
      })),
      revenueByCategory: categoryBreakdown.map(({ category, revenue, products: count }) => ({
        category,
        revenue,
        products: count,
      })),
    });
  } catch (error) {
    next(error);
  }
};

