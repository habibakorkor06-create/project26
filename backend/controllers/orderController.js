const Bag = require('../models/Bag');
const Order = require('../models/Order');

// Customer reserves a bag: reduces the bag's quantity and creates an Order
exports.createOrder = async (req, res) => {
  try {
    const { bagId } = req.body;
    const quantity = Number(req.body.quantity ?? 1);

    if (!bagId) {
      return res.status(400).json({ message: 'bagId is required' });
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be a whole number of at least 1' });
    }

    // One atomic step: only reduces the quantity if enough is left and the pickup window is still open.
    // This stops two customers from reserving the last bag at the same time.
    const bag = await Bag.findOneAndUpdate(
      { _id: bagId, quantityAvailable: { $gte: quantity }, pickupEnd: { $gt: new Date() } },
      { $inc: { quantityAvailable: -quantity } },
      { new: true }
    );

    if (!bag) {
      return res.status(409).json({
        message: 'This bag is no longer available (sold out, not enough left, or pickup time has ended)',
      });
    }

    try {
      const order = await Order.create({
        customer: req.user._id,
        bag: bag._id,
        store: bag.store,
        quantity,
      });

      const fullOrder = await Order.findById(order._id)
        .populate('bag', 'title discountedPrice pickupStart pickupEnd')
        .populate('store', 'name address');

      res.status(201).json(fullOrder);
    } catch (err) {
      // If saving the order failed, give the quantity back
      await Bag.updateOne({ _id: bag._id }, { $inc: { quantityAvailable: quantity } });
      throw err;
    }
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};