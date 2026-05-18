const express = require('express');
const { getDashboardSummary } = require('../controllers/adminController');
const { protect, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/dashboard', protect, isAdmin, getDashboardSummary);

module.exports = router;
