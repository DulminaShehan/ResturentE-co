const express = require('express');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { createReview, getReviewsForProduct } = require('../controllers/reviewController');
const { protect, isAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.route('/').get(getProducts).post(protect, isAdmin, upload.single('image'), createProduct);
router
  .route('/:id')
  .get(getProductById)
  .put(protect, isAdmin, upload.single('image'), updateProduct)
  .delete(protect, isAdmin, deleteProduct);

router.route('/:id/reviews').get(getReviewsForProduct).post(protect, createReview);

module.exports = router;
