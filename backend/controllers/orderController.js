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

// Customer sees their own orders, newest first
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .sort({ createdAt: -1 })
      .populate('bag', 'title discountedPrice pickupStart pickupEnd')
      .populate('store', 'name address');

    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Customer cancels their own reserved order and the bag's quantity is restored
exports.cancelOrder = async (req, res) => {
  try {
    // One atomic step: only cancels if it is this customer's order and still "reserved".
    // This stops the quantity from being restored twice if the button is clicked twice.
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, customer: req.user._id, status: 'reserved' },
      { status: 'cancelled' },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        message: 'Order not found, or it can no longer be cancelled',
      });
    }

    await Bag.updateOne(
      { _id: order.bag },
      { $inc: { quantityAvailable: order.quantity } }
    );

    res.status(200).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Store owner sees all orders for their store, newest first
exports.getStoreOrders = async (req, res) => {
  try {
    const Store = require('../models/Store');
    const store = await Store.findOne({ owner: req.user._id });

    if (!store) {
      return res.status(404).json({ message: 'You do not have a store yet' });
    }

    const orders = await Order.find({ store: store._id })
      .sort({ createdAt: -1 })
      .populate('bag', 'title discountedPrice pickupStart pickupEnd')
      .populate('customer', 'name');

    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Store owner marks one of their store's reserved orders as collected
exports.markCollected = async (req, res) => {
  try {
    const Store = require('../models/Store');
    const store = await Store.findOne({ owner: req.user._id });

    if (!store) {
      return res.status(404).json({ message: 'You do not have a store yet' });
    }

    // One atomic step: only works if the order belongs to this store and is still "reserved"
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, store: store._id, status: 'reserved' },
      { status: 'collected' },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        message: 'Order not found, or it can no longer be marked as collected',
      });
    }

    res.status(200).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};