const Customer = require('../models/Customer');
const Deal = require('../models/Deal');
const Lead = require('../models/Lead');
const Service = require('../models/Service');

exports.getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createCustomer = async (req, res) => {
  try {
    const customer = await Customer.create(req.body);
    res.status(201).json(customer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(customer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteCustomer = async (req, res) => {
  try {
    await Customer.findByIdAndDelete(req.params.id);
    await Promise.all([
      Lead.deleteMany({ customer: req.params.id }),
      Deal.deleteMany({ customer: req.params.id }),
      Service.deleteMany({ customer: req.params.id }),
    ]);
    res.json({ message: 'Customer deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id).populate('ownedVehicles');
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    const [leads, deals, services] = await Promise.all([
      Lead.find({ customer: customer._id }).populate('vehicleInterest assignedTo'),
      Deal.find({ customer: customer._id }).populate('vehicle lead'),
      Service.find({ customer: customer._id }).populate('vehicle advisor technicians parts.part'),
    ]);

    res.json({ customer, leads, deals, services });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
