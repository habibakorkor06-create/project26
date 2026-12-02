const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { getMyBags, createBag, updateBag, deleteBag } = require('../controllers/bagController');

router.get('/my', protect, restrictTo('store'), getMyBags);
router.post('/', protect, restrictTo('store'), createBag);
router.put('/:id', protect, restrictTo('store'), updateBag);
router.delete('/:id', protect, restrictTo('store'), deleteBag);

module.exports = router;