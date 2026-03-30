const Deal = require('../models/Deal');
const Lead = require('../models/Lead');
const Vehicle = require('../models/Vehicle');
const { applyDealEffects, ensureCustomer } = require('../services/workflowService');

function creditDecision(score) {
  let tier = 'Tier 4';
  if (score >= 740) tier = 'Tier 1';
  else if (score >= 680) tier = 'Tier 2';
  else if (score >= 620) tier = 'Tier 3';

  return {
    tier,
    status: ['Tier 1', 'Tier 2'].includes(tier) ? 'Approved' : 'Conditional Approval',
  };
}

exports.getDeals = async (req, res) => {
  try {
    const deals = await Deal.find()
      .populate('lead customer vehicle')
      .sort({ createdAt: -1 });
    res.json(deals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createDeal = async (req, res) => {
  try {
    const lead = await Lead.findById(req.body.lead);
    const vehicle = await Vehicle.findById(req.body.vehicle);

    if (!lead || !vehicle) {
      return res.status(400).json({ message: 'Lead and vehicle are required' });
    }

    const customer = await ensureCustomer({
      customer: lead.customer,
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
    });

    const addOns = req.body.addOns || [];
    const addOnTotal = addOns.reduce((sum, item) => sum + Number(item.price || 0), 0);
    const salePrice = Number(req.body.salePrice || vehicle.price);
    const discount = Number(req.body.discount || 0);
    const taxes = Number(req.body.taxes || 0);
    const fees = Number(req.body.fees || 0);
    const finalPrice = salePrice - discount + taxes + fees + addOnTotal;

    const deal = await Deal.create({
      ...req.body,
      customer: customer._id,
      salePrice,
      discount,
      taxes,
      fees,
      finalPrice,
    });

    const populated = await Deal.findById(deal._id).populate('lead customer vehicle');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateDeal = async (req, res) => {
  try {
    const deal = await Deal.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('lead customer vehicle');
    await applyDealEffects(deal._id);
    const refreshed = await Deal.findById(deal._id).populate('lead customer vehicle');
    res.json(refreshed);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteDeal = async (req, res) => {
  try {
    await Deal.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deal deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.runCreditCheck = async (req, res) => {
  try {
    const requestedScore = Number(req.body.score || 0);
    const score = requestedScore || Math.floor(Math.random() * 280) + 580;
    const result = creditDecision(score);

    res.json({
      score,
      tier: result.tier,
      status: result.status,
      message: `${result.status} with ${result.tier} pricing.`,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
