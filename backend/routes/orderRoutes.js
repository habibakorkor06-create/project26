const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { createOrder } = require('../controllers/orderController');

router.post('/', protect, restrictTo('customer'), createOrder);

module.exports = router;