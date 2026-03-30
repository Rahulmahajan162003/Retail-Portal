const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  vin: { type: String, required: true, unique: true },
  make: { type: String, required: true },
  model: { type: String, required: true },
  trim: { type: String, default: '' },
  year: { type: Number, required: true },
  type: { type: String, enum: ['new', 'used'], default: 'new' },
  lifecycleStatus: {
    type: String,
    enum: ['Factory Order', 'In Transit', 'Delivered', 'Sold'],
    default: 'Delivered',
  },
  retailStatus: {
    type: String,
    enum: ['Available', 'Reserved', 'In Service', 'Sold'],
    default: 'Available',
  },
  price: { type: Number, required: true },
  msrp: { type: Number, required: true },
  cost: { type: Number, required: true },
  mileage: { type: Number, default: 0 },
  color: { type: String, default: 'Black' },
  variant: { type: String, default: 'Base' },
  fuelType: { type: String, default: 'Gasoline' },
  transmission: { type: String, default: 'Automatic' },
  condition: { type: String, default: 'Excellent' },
  location: { type: String, default: 'Main Showroom' },
  image: { type: String, default: '' },
  features: [{ type: String }],
  factoryOrderDate: Date,
  arrivalDate: Date,
  listedAt: { type: Date, default: Date.now },
  soldAt: Date,
  daysInInventory: { type: Number, default: 0 },
  turnRate: { type: Number, default: 0 },
  profitMargin: { type: Number, default: 0 },
  reconditioning: {
    status: {
      type: String,
      enum: ['Not Required', 'Inspection', 'Parts Ordered', 'In Progress', 'Complete'],
      default: 'Not Required',
    },
    budget: { type: Number, default: 0 },
    notes: { type: String, default: '' },
  },
}, { timestamps: true });

vehicleSchema.index({ retailStatus: 1, lifecycleStatus: 1 });
vehicleSchema.index({ make: 1, model: 1, type: 1 });

module.exports = mongoose.model('Vehicle', vehicleSchema);
