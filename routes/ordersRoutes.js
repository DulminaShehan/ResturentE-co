const express = require('express');
const {
  createOrder,
  getOrders,
  getOrdersByUser,
  getOrderById,
  updateOrderStatus,
  deleteOrder
} = require('../controllers/orderController');
const { protect, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/').get(protect, isAdmin, getOrders).post(protect, createOrder);
router.route('/my').get(protect, getOrdersByUser);
router.route('/:id').get(protect, getOrderById).delete(protect, isAdmin, deleteOrder);
router.put('/:id/status', protect, isAdmin, updateOrderStatus);

module.exports = router;
