const express = require('express');

const { getDashboardSummary } = require('../controllers/adminController');

const router = express.Router();

router.get('/dashboard', getDashboardSummary);

module.exports = router;
