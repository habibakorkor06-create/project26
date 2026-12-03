const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    bag: { type: mongoose.Schema.Types.ObjectId, ref: 'Bag', required: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
    quantity: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ['reserved', 'collected', 'cancelled'],
      default: 'reserved',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);