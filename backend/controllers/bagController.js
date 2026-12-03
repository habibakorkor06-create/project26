const Bag = require('../models/Bag');
const Store = require('../models/Store');

// Customers: list bags that can still be reserved, optionally filtered by store category
exports.getAvailableBags = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = {
      quantityAvailable: { $gt: 0 },
      pickupEnd: { $gt: new Date() },
    };

    if (category && category !== 'all') {
      const stores = await Store.find({ category }).select('_id');
      filter.store = { $in: stores.map((s) => s._id) };
    }

    const bags = await Bag.find(filter)
      .populate('store', 'name address category description')
      .sort({ pickupStart: 1 });
    res.json(bags);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all bags of my store
exports.getMyBags = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    const bags = await Bag.find({ store: store._id });
    res.json(bags);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create a new bag in my store
exports.createBag = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    const bag = await Bag.create({ ...req.body, store: store._id });
    res.status(201).json(bag);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Edit a bag (only if it belongs to my store)
exports.updateBag = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    const bag = await Bag.findOne({ _id: req.params.id, store: store._id });
    if (!bag) {
      return res.status(404).json({ message: 'Bag not found' });
    }
    Object.assign(bag, req.body); // put the new values into the bag
    await bag.save();             // save() also checks the rules in Bag.js
    res.json(bag);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete a bag (only if it belongs to my store)
exports.deleteBag = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    const bag = await Bag.findOneAndDelete({ _id: req.params.id, store: store._id });
    if (!bag) {
      return res.status(404).json({ message: 'Bag not found' });
    }
    res.json({ message: 'Bag deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};