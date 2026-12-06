const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middleware/authMiddleware");
const c = require("../controllers/reviewController");

router.get("/stores/:storeId/reviews", c.getStoreReviews);
router.post("/stores/:storeId/reviews", protect, restrictTo("customer"), c.createReview);
router.put("/reviews/:id", protect, restrictTo("customer"), c.updateReview);
router.delete("/reviews/:id", protect, restrictTo("customer"), c.deleteReview);

module.exports = router;

