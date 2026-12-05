const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const {
  createOrder,
  getMyOrders,
  cancelOrder,
  getStoreOrders,
  markCollected,
} = require('../controllers/orderController');

router.post('/', protect, restrictTo('customer'), createOrder);

// Customer
router.get('/my', protect, restrictTo('customer'), getMyOrders);
router.patch('/:id/cancel', protect, restrictTo('customer'), cancelOrder);

// Store owner
router.get('/store', protect, restrictTo('store'), getStoreOrders);
router.patch('/:id/collect', protect, restrictTo('store'), markCollected);

module.exports = router;