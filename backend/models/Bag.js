const mongoose = require('mongoose');

const bagSchema = new mongoose.Schema({
  store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
  title: { type: String, required: true },
  description: { type: String },
  originalPrice: { type: Number, required: true, min: 0 },
  discountedPrice: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: function (v) { return v <= this.originalPrice; },
      message: 'Discounted price cannot be more than the original price',
    },
  },
  quantityAvailable: { type: Number, required: true, min: 0 },
  pickupStart: { type: Date, required: true },
  pickupEnd: {
    type: Date,
    required: true,
    validate: {
      validator: function (v) { return v > this.pickupStart; },
      message: 'Pickup end must be after pickup start',
    },
  },
});

module.exports = mongoose.model('Bag', bagSchema);