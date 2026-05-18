const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');

const getDashboardSummary = async (req, res, next) => {
  try {
    const [productCount, orderCount, reviewCount, pendingOrders, recentProducts, recentOrders] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      Review.countDocuments(),
      Order.countDocuments({ status: 'Pending' }),
      Product.find().sort({ createdAt: -1 }).limit(5),
      Order.find().sort({ createdAt: -1 }).limit(5)
    ]);

    const revenueResult = await Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, revenue: { $sum: '$total' } } }
    ]);

    res.json({
      counts: {
        products: productCount,
        orders: orderCount,
        reviews: reviewCount,
        pendingOrders
      },
      revenue: revenueResult[0]?.revenue || 0,
      recentProducts,
      recentOrders
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardSummary
};
