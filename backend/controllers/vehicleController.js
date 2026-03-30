const Appraisal = require('../models/Appraisal');
const Deal = require('../models/Deal');
const Service = require('../models/Service');
const Vehicle = require('../models/Vehicle');
const { computeVehicleMetrics, syncVehicle } = require('../services/workflowService');

exports.getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find().sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getVehicleById = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    const appraisals = await Appraisal.find({ vehicle: req.params.id }).sort({ createdAt: -1 });
    const deals = await Deal.find({ vehicle: req.params.id }).populate('customer lead').sort({ createdAt: -1 });
    const services = await Service.find({ vehicle: req.params.id })
      .populate('customer advisor technicians parts.part')
      .sort({ startAt: -1 });

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    res.json({ vehicle, appraisals, deals, services });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createVehicle = async (req, res) => {
  try {
    const vehicle = new Vehicle({
      ...req.body,
      ...computeVehicleMetrics(req.body),
    });
    await vehicle.save();
    res.status(201).json(vehicle);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateVehicle = async (req, res) => {
  try {
    const vehicle = await syncVehicle(req.params.id, req.body);
    res.json(vehicle);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteVehicle = async (req, res) => {
  try {
    await Vehicle.findByIdAndDelete(req.params.id);
    res.json({ message: 'Vehicle deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.runAppraisal = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    const mileageFactor = vehicle.mileage > 0 ? Math.max(0.72, 1 - vehicle.mileage / 200000) : 0.96;
    const conditionFactor = {
      Excellent: 1,
      Good: 0.93,
      Fair: 0.85,
      Poor: 0.72,
    }[vehicle.condition] || 0.9;
    const valuation = Math.round((vehicle.price || vehicle.msrp || 0) * mileageFactor * conditionFactor);

    const appraisal = await Appraisal.create({
      vehicle: vehicle._id,
      customer: req.body.customer || null,
      model: `${vehicle.make} ${vehicle.model} ${vehicle.trim || ''}`.trim(),
      year: vehicle.year,
      mileage: vehicle.mileage,
      condition: vehicle.condition,
      valuation,
      provider: req.body.provider || 'Black Book Simulated Feed',
      recommendation:
        valuation > vehicle.cost
          ? 'Retail after detailing, alignment check, and brake inspection.'
          : 'Wholesale exit recommended unless reconditioning budget stays under target.',
      reconditioningStatus: vehicle.reconditioning?.status === 'Not Required' ? 'Inspection' : 'In Progress',
    });

    vehicle.reconditioning = {
      status: appraisal.reconditioningStatus === 'Inspection' ? 'Inspection' : vehicle.reconditioning.status,
      budget: Math.round(valuation * 0.06),
      notes: 'Appraisal generated from simulated market feed.',
    };
    await vehicle.save();

    res.status(201).json(appraisal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
