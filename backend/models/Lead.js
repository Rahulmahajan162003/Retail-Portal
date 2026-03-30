const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  name: { type: String, required: true },
  email: { type: String },
  phone: { type: String },
  source: {
    type: String,
    enum: ['Web Form', 'Phone', 'Third Party', 'Walk-in'],
    default: 'Web Form',
  },
  status: {
    type: String,
    enum: ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'],
    default: 'New',
  },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  vehicleInterest: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
  budget: Number,
  notes: String,
  lastContactedAt: Date,
  nextFollowUpAt: Date,
  timeline: [
    {
      label: String,
      detail: String,
      at: { type: Date, default: Date.now },
    },
  ],
}, { timestamps: true });

leadSchema.index({ status: 1, source: 1 });
leadSchema.index({ email: 1, phone: 1 });

module.exports = mongoose.model('Lead', leadSchema);
