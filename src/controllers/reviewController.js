const Review = require('../models/Review');
const Product = require('../models/Product');

const getPopulatedReviews = async (query) => {
  const reviews = await query.populate('userId', 'name').populate('productId', 'name category image');
  return reviews.map((review) => review.toObject());
};

const createReview = async (req, res, next) => {
  try {
    const userId = req.user?._id;
    const productId = req.params.id || req.body.productId;
    const { rating, comment } = req.body;

    if (!userId || !productId || !rating || !comment) {
      res.status(400);
      throw new Error('productId, rating, and comment are required');
    }

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const duplicateReview = await Review.findOne({ userId, productId });
    if (duplicateReview) {
      res.status(409);
      throw new Error('You have already reviewed this product');
    }

    const review = await Review.create({ userId, productId, rating, comment });
    const populatedReview = await Review.findById(review._id).populate('userId', 'name');

    res.status(201).json({ success: true, data: populatedReview });
  } catch (error) {
    next(error);
  }
};

const getReviews = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.productId) {
      filter.productId = req.query.productId;
    }

    const reviews = await getPopulatedReviews(Review.find(filter).sort({ createdAt: -1 }));

    res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    next(error);
  }
};

const getReviewsForProduct = async (req, res, next) => {
  try {
    const reviews = await getPopulatedReviews(Review.find({ productId: req.params.id }).sort({ createdAt: -1 }));

    res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    next(error);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    const isOwner = req.user && String(review.userId) === String(req.user._id);
    if (!(req.user && (req.user.role === 'admin' || isOwner))) {
      res.status(403);
      throw new Error('Not authorized to delete this review');
    }

    await review.deleteOne();

    res.status(200).json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getReviews,
  getReviewsForProduct,
  deleteReview
};
