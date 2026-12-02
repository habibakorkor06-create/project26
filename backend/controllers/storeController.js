const Store = require('../models/Store');

// Create my store profile
exports.createStore = async (req, res) => {
  try {
    const store = await Store.create({
      owner: req.user.id,          // the logged-in user is the owner
      name: req.body.name,
      address: req.body.address,
      category: req.body.category,
      description: req.body.description,
    });
    res.status(201).json(store);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Get my store profile
exports.getMyStore = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id });
    if (!store) {
      return res.status(404).json({ message: 'No store yet' });
    }
    res.json(store);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};