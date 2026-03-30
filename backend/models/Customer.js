const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    postalCode: { type: String, default: '' },
    preferredContact: { type: String, enum: ['Email', 'Phone', 'SMS'], default: 'Email' },
    tags: [{ type: String }],
    ownedVehicles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' }],
    retentionScore: { type: Number, default: 0 },
    satisfactionScore: { type: Number, default: 0 },
  },
  { timestamps: true }
);

customerSchema.virtual('fullName').get(function fullName() {
  return `${this.firstName} ${this.lastName}`;
});

customerSchema.index({ lastName: 1, firstName: 1 });

module.exports = mongoose.model('Customer', customerSchema);
