const mongoose = require('mongoose');

const storeSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true }, // one store per owner
  name: { type: String, required: true },
  address: { type: String, required: true },
  category: {
    type: String,
    enum: ['bakery', 'restaurant', 'cafe', 'grocery', 'other'],
    default: 'other',
  },
  description: { type: String },
});

module.exports = mongoose.model('Store', storeSchema);