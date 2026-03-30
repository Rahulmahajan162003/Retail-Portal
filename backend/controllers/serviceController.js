const Part = require('../models/Part');
const Service = require('../models/Service');
const { adjustPartsInventory, checkAvailability } = require('../services/workflowService');

exports.getAppointments = async (req, res) => {
  try {
    const appointments = await Service.find()
      .populate('customer vehicle advisor technicians parts.part')
      .sort({ startAt: 1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createAppointment = async (req, res) => {
  try {
    const availability = await checkAvailability({
      startAt: req.body.startAt,
      endAt: req.body.endAt,
      technicians: req.body.technicians || [],
    });

    if (!availability.available) {
      return res.status(409).json({ message: 'Selected technicians already have overlapping bookings' });
    }

    const appointment = await Service.create(req.body);
    if ((req.body.parts || []).length) {
      await adjustPartsInventory(req.body.parts, -1);
    }

    const populated = await Service.findById(appointment._id).populate(
      'customer vehicle advisor technicians parts.part'
    );
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateAppointment = async (req, res) => {
  try {
    const current = await Service.findById(req.params.id);
    if (!current) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const availability = await checkAvailability({
      startAt: req.body.startAt || current.startAt,
      endAt: req.body.endAt || current.endAt,
      technicians: req.body.technicians || current.technicians,
      excludeId: current._id,
    });

    if (!availability.available) {
      return res.status(409).json({ message: 'Selected technicians already have overlapping bookings' });
    }

    if (req.body.parts) {
      await adjustPartsInventory(current.parts || [], 1);
      await adjustPartsInventory(req.body.parts, -1);
    }

    const updated = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate(
      'customer vehicle advisor technicians parts.part'
    );
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteAppointment = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (service) {
      await adjustPartsInventory(service.parts || [], 1);
      await Service.findByIdAndDelete(req.params.id);
    }
    res.json({ message: 'Appointment deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAvailability = async (req, res) => {
  try {
    const appointments = await Service.find({ status: { $ne: 'Cancelled' } }).select('startAt endAt technicians bay');
    res.json({
      techniciansBusy: appointments.map((appointment) => ({
        id: appointment._id,
        startAt: appointment.startAt,
        endAt: appointment.endAt,
        technicians: appointment.technicians,
        bay: appointment.bay,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.partsCatalog = async (req, res) => {
  try {
    const parts = await Part.find().sort({ name: 1 }).limit(20);
    res.json(parts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
