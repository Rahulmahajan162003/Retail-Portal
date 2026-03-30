const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema({
  lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  financingType: { type: String, enum: ['Cash', 'Finance', 'Lease'], default: 'Finance' },
  salePrice: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  taxes: { type: Number, default: 0 },
  fees: { type: Number, default: 0 },
  finalPrice: { type: Number, required: true },
  addOns: [
    {
      name: String,
      price: Number,
    },
  ],
  leaseComparison: {
    monthly: Number,
    dueAtSigning: Number,
    termMonths: Number,
  },
  purchaseComparison: {
    apr: Number,
    monthly: Number,
    downPayment: Number,
    termMonths: Number,
  },
  creditApproval: {
    score: Number,
    tier: String,
    status: String,
  },
  documentSigned: { type: Boolean, default: false },
  status: {
    type: String,
    enum: ['Draft', 'Submitted', 'Approved', 'Signed', 'Funded', 'Cancelled'],
    default: 'Draft',
  },
}, { timestamps: true });

dealSchema.index({ status: 1, financingType: 1 });

module.exports = mongoose.model('Deal', dealSchema);
