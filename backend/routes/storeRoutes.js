const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { createStore, getMyStore } = require('../controllers/storeController');

router.post('/', protect, restrictTo('store'), createStore);
router.get('/me', protect, restrictTo('store'), getMyStore);

module.exports = router;