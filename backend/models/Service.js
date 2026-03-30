const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    advisor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    technicians: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    title: { type: String, required: true },
    concern: { type: String, default: '' },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    bay: { type: String, default: 'Bay 1' },
    status: {
      type: String,
      enum: ['Scheduled', 'Checked In', 'In Progress', 'Ready', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
    laborHours: { type: Number, default: 1 },
    estimatedRevenue: { type: Number, default: 0 },
    parts: [
      {
        part: { type: mongoose.Schema.Types.ObjectId, ref: 'Part' },
        quantity: { type: Number, default: 1 },
      },
    ],
  },
  { timestamps: true }
);

serviceSchema.index({ startAt: 1, endAt: 1 });

module.exports = mongoose.model('Service', serviceSchema);
