const mongoose = require('mongoose');

const partSchema = new mongoose.Schema({
  partNumber: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  manufacturerSku: String,
  category: { type: String, default: 'General' },
  stock: { type: Number, required: true },
  minThreshold: { type: Number, required: true },
  cost: { type: Number, default: 0 },
  salePrice: { type: Number, default: 0 },
  location: { type: String, default: 'Parts Room A' },
  compatibleModels: [{ type: String }],
}, { timestamps: true });

partSchema.index({ stock: 1, minThreshold: 1 });

module.exports = mongoose.model('Part', partSchema);
