const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    title: { type: String, required: true },
    detail: { type: String, default: '' },
    dueAt: { type: Date, required: true },
    type: {
      type: String,
      enum: ['Call', 'Email', 'SMS', 'Reminder', 'Service'],
      default: 'Reminder',
    },
    status: { type: String, enum: ['Pending', 'Done'], default: 'Pending' },
  },
  { timestamps: true }
);

taskSchema.index({ status: 1, dueAt: 1 });

module.exports = mongoose.model('Task', taskSchema);
