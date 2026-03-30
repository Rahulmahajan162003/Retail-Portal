const mongoose = require('mongoose');

const appraisalSchema = new mongoose.Schema(
  {
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    model: { type: String, required: true },
    year: { type: Number, required: true },
    mileage: { type: Number, required: true },
    condition: { type: String, required: true },
    valuation: { type: Number, required: true },
    provider: { type: String, default: 'KBB Simulated Feed' },
    recommendation: { type: String, default: '' },
    reconditioningStatus: {
      type: String,
      enum: ['Inspection', 'Estimate Approved', 'In Progress', 'Complete'],
      default: 'Inspection',
    },
  },
  { timestamps: true }
);

appraisalSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Appraisal', appraisalSchema);
