const Lead = require('../models/Lead');
const Task = require('../models/Task');
const User = require('../models/User');
const { ensureCustomer, syncLeadTimeline } = require('../services/workflowService');

exports.getLeads = async (req, res) => {
  try {
    const leads = await Lead.find()
      .populate('customer vehicleInterest assignedTo')
      .sort({ createdAt: -1 });
    const tasks = await Task.find().populate('assignedTo').sort({ dueAt: 1 });
    res.json({ leads, tasks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createLead = async (req, res) => {
  try {
    const customer = await ensureCustomer(req.body);
    const assignedUser =
      req.body.assignedTo || (await User.findOne({ role: 'sales' }).select('_id'));

    const lead = await Lead.create({
      ...req.body,
      customer: customer?._id,
      assignedTo: req.body.assignedTo || assignedUser?._id || null,
      timeline: [
        {
          label: 'Lead created',
          detail: `Captured from ${req.body.source || 'Web Form'}.`,
        },
      ],
    });

    if (req.body.nextFollowUpAt) {
      await Task.create({
        lead: lead._id,
        customer: customer?._id,
        assignedTo: lead.assignedTo,
        title: 'Initial follow-up',
        detail: `Reach out to ${lead.name} about ${req.body.notes || 'vehicle interest'}.`,
        dueAt: req.body.nextFollowUpAt,
        type: 'Call',
      });
    }

    const populated = await Lead.findById(lead._id).populate('customer vehicleInterest assignedTo');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateLead = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate(
      'customer vehicleInterest assignedTo'
    );
    res.json(lead);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteLead = async (req, res) => {
  try {
    await Task.deleteMany({ lead: req.params.id });
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ message: 'Lead deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addTask = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    const task = await Task.create({
      lead: lead._id,
      customer: lead.customer,
      assignedTo: req.body.assignedTo || lead.assignedTo,
      title: req.body.title,
      detail: req.body.detail,
      dueAt: req.body.dueAt,
      type: req.body.type || 'Reminder',
    });

    await syncLeadTimeline(lead._id, {
      label: 'Follow-up scheduled',
      detail: `${task.title} due ${new Date(task.dueAt).toLocaleString()}.`,
      nextFollowUpAt: task.dueAt,
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.simulateThirdPartyLead = async (req, res) => {
  try {
    const lead = await Lead.create({
      name: 'Marketplace Prospect',
      email: `prospect${Date.now()}@listing-hub.example`,
      phone: '555-0199',
      source: 'Third Party',
      status: 'New',
      budget: 36000,
      notes: 'Simulated third-party lead import',
      timeline: [
        {
          label: 'Imported lead',
          detail: 'Sourced from partner listing feed.',
        },
      ],
    });

    res.status(201).json(lead);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
