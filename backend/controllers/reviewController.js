const mongoose = require("mongoose");
const Review = require("../models/Review");
const Order = require("../models/Order");
const Bag = require("../models/Bag");
const Store = require("../models/Store");

// Has this customer collected at least one order from this store?
async function hasCollectedOrder(customerId, storeId) {
  const bagIds = await Bag.find({ store: storeId }).distinct("_id");
  const order = await Order.exists({
    customer: customerId,
    bag: { $in: bagIds },
    status: "collected",
  });
  return !!order;
}

// GET /api/stores/:storeId/reviews  (public)
exports.getStoreReviews = async (req, res) => {
  try {
    const { storeId } = req.params;
    if (!mongoose.isValidObjectId(storeId))
      return res.status(400).json({ message: "Invalid store id" });

    const reviews = await Review.find({ store: storeId })
      .populate("customer", "name")
      .sort({ createdAt: -1 });

    const stats = await Review.aggregate([
      { $match: { store: new mongoose.Types.ObjectId(storeId) } },
      { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);

    res.json({
      averageRating: stats.length ? Math.round(stats[0].average * 10) / 10 : null,
      count: stats.length ? stats[0].count : 0,
      reviews,
    });
  } catch (err) {
    res.status(500).json({ message: "Could not load reviews" });
  }
};

// POST /api/stores/:storeId/reviews  (customer only)
exports.createReview = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating, comment } = req.body;

    if (!mongoose.isValidObjectId(storeId) || !(await Store.exists({ _id: storeId })))
      return res.status(404).json({ message: "Store not found" });
    if (!(await hasCollectedOrder(req.user.id, storeId)))
      return res.status(403).json({ message: "You can only review a store after collecting an order" });
    if (await Review.exists({ customer: req.user.id, store: storeId }))
      return res.status(409).json({ message: "You already reviewed this store. Edit your review instead." });

    const review = await Review.create({
      customer: req.user.id,
      store: storeId,
      rating,
      comment,
    });
    res.status(201).json(review);
  } catch (err) {
    if (err.name === "ValidationError")
      return res.status(400).json({ message: err.message });
    res.status(500).json({ message: "Could not create review" });
  }
};

// PUT /api/reviews/:id  (the review's author only)
exports.updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found" });
    if (review.customer.toString() !== req.user.id)
      return res.status(403).json({ message: "You can only edit your own review" });

    if (req.body.rating !== undefined) review.rating = req.body.rating;
    if (req.body.comment !== undefined) review.comment = req.body.comment;
    await review.save();
    res.json(review);
  } catch (err) {
    if (err.name === "ValidationError")
      return res.status(400).json({ message: err.message });
    res.status(500).json({ message: "Could not update review" });
  }
};

// DELETE /api/reviews/:id  (the review's author only)
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found" });
    if (review.customer.toString() !== req.user.id)
      return res.status(403).json({ message: "You can only delete your own review" });

    await review.deleteOne();
    res.json({ message: "Review deleted" });
  } catch (err) {
    res.status(500).json({ message: "Could not delete review" });
  }
};
