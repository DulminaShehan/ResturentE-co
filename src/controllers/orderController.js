const Order = require('../models/Order');
const Product = require('../models/Product');

const buildOrderSummary = async (items = []) => {
  const productIds = items.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((product) => [String(product._id), product]));

  const normalizedItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = productMap.get(String(item.productId));

    if (!product) {
      throw new Error(`Product not found for item ${item.productId}`);
    }

    if (!product.isAvailable) {
      throw new Error(`${product.name} is currently unavailable`);
    }

    const quantity = Number(item.quantity) || 1;
    const price = Number(product.price);
    subtotal += price * quantity;

    normalizedItems.push({
      product: product._id,
      name: product.name,
      price,
      quantity
    });
  }

  const deliveryFee = subtotal > 50 ? 0 : 4.99;
  const tax = Number((subtotal * 0.08).toFixed(2));
  const total = Number((subtotal + deliveryFee + tax).toFixed(2));

  return { normalizedItems, subtotal, deliveryFee, tax, total };
};

const createOrder = async (req, res, next) => {
  try {
    const { items, deliveryAddress } = req.body;
    const userId = req.body.userId || req.user?._id;

    if (!userId || !items || !Array.isArray(items) || items.length === 0 || !deliveryAddress) {
      res.status(400);
      throw new Error('userId, deliveryAddress, and at least one cart item are required');
    }

    const summary = await buildOrderSummary(items);

    const order = await Order.create({
      userId,
      items: summary.normalizedItems,
      totalAmount: summary.total,
      deliveryAddress
    });

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).populate('userId', 'name email').populate('items.productId', 'name price image');
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
};

const getOrdersByUser = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const orders = await Order.find({ userId }).sort({ createdAt: -1 }).populate('items.productId', 'name price image');
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.productId userId');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // allow admin or owner
    const isOwner = req.user && String(order.userId._id || order.userId) === String(req.user._id);
    if (!(req.user && (req.user.role === 'admin' || isOwner))) {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowed = ['confirmed', 'delivered', 'cancelled'];
    if (!allowed.includes(status)) {
      res.status(400);
      throw new Error('Invalid status');
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    order.status = status;
    await order.save();

    const populated = await Order.findById(order._id).populate('userId', 'name email').populate('items.productId', 'name price image');
    res.status(200).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrdersByUser,
  getOrderById,
  updateOrderStatus,
  deleteOrder
};
