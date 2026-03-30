const Customer = require('../models/Customer');
const Deal = require('../models/Deal');
const Lead = require('../models/Lead');
const Part = require('../models/Part');
const Service = require('../models/Service');
const Vehicle = require('../models/Vehicle');

async function ensureCustomer(payload) {
  if (payload.customer) {
    return Customer.findById(payload.customer);
  }

  if (!payload.email) {
    return null;
  }

  let customer = await Customer.findOne({ email: payload.email });

  if (!customer) {
    customer = await Customer.create({
      firstName: payload.firstName || payload.name?.split(' ')?.[0] || 'Guest',
      lastName: payload.lastName || payload.name?.split(' ')?.slice(1).join(' ') || 'Customer',
      email: payload.email,
      phone: payload.phone || 'N/A',
      preferredContact: payload.preferredContact || 'Email',
    });
  }

  return customer;
}

function computeVehicleMetrics(vehicle) {
  const soldDate = vehicle.soldAt ? new Date(vehicle.soldAt) : new Date();
  const listedDate = vehicle.listedAt ? new Date(vehicle.listedAt) : new Date();
  const daysInInventory = Math.max(1, Math.ceil((soldDate - listedDate) / (1000 * 60 * 60 * 24)));
  const gross = (vehicle.price || 0) - (vehicle.cost || 0);
  const profitMargin = vehicle.price ? (gross / vehicle.price) * 100 : 0;
  const turnRate = daysInInventory ? 365 / daysInInventory : 0;

  return {
    daysInInventory,
    profitMargin: Number(profitMargin.toFixed(1)),
    turnRate: Number(turnRate.toFixed(1)),
  };
}

async function syncVehicle(vehicleId, updates) {
  const vehicle = await Vehicle.findById(vehicleId);

  if (!vehicle) {
    throw new Error('Vehicle not found');
  }

  Object.assign(vehicle, updates);
  Object.assign(vehicle, computeVehicleMetrics(vehicle));
  await vehicle.save();

  return vehicle;
}

async function syncLeadTimeline(leadId, entry) {
  const lead = await Lead.findById(leadId);

  if (!lead) {
    throw new Error('Lead not found');
  }

  lead.timeline.push({
    label: entry.label,
    detail: entry.detail,
    at: new Date(),
  });

  if (entry.status) {
    lead.status = entry.status;
  }

  if (entry.nextFollowUpAt) {
    lead.nextFollowUpAt = entry.nextFollowUpAt;
  }

  lead.lastContactedAt = new Date();
  await lead.save();
  return lead;
}

async function applyDealEffects(dealId) {
  const deal = await Deal.findById(dealId).populate('vehicle').populate('lead').populate('customer');

  if (!deal) {
    throw new Error('Deal not found');
  }

  if (['Approved', 'Signed', 'Funded'].includes(deal.status)) {
    await syncVehicle(deal.vehicle._id, {
      lifecycleStatus: deal.status === 'Funded' ? 'Sold' : deal.vehicle.lifecycleStatus,
      retailStatus: deal.status === 'Funded' ? 'Sold' : 'Reserved',
      soldAt: deal.status === 'Funded' ? new Date() : deal.vehicle.soldAt,
    });

    await syncLeadTimeline(deal.lead._id, {
      label: `Deal ${deal.status}`,
      detail: `${deal.financingType} deal is now ${deal.status.toLowerCase()}.`,
      status: deal.status === 'Funded' ? 'Converted' : 'Qualified',
    });

    if (deal.status === 'Funded') {
      const customer = await Customer.findById(deal.customer._id);
      const owned = new Set(customer.ownedVehicles.map((item) => item.toString()));
      owned.add(deal.vehicle._id.toString());
      customer.ownedVehicles = Array.from(owned);
      customer.retentionScore = Math.min(100, (customer.retentionScore || 65) + 8);
      await customer.save();
    }
  }

  return deal;
}

async function checkAvailability({ startAt, endAt, technicians = [], excludeId }) {
  const query = {
    status: { $ne: 'Cancelled' },
    startAt: { $lt: new Date(endAt) },
    endAt: { $gt: new Date(startAt) },
  };

  if (technicians.length) {
    query.technicians = { $in: technicians };
  }

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  const overlapping = await Service.find(query);
  return {
    available: overlapping.length === 0,
    overlapping,
  };
}

async function adjustPartsInventory(parts, multiplier = -1) {
  await Promise.all(
    parts.map(async (item) => {
      if (!item.part) {
        return;
      }

      const part = await Part.findById(item.part);
      if (!part) {
        return;
      }

      part.stock += multiplier * Number(item.quantity || 0);
      if (part.stock < 0) {
        throw new Error(`Insufficient stock for ${part.name}`);
      }
      await part.save();
    })
  );
}

module.exports = {
  ensureCustomer,
  applyDealEffects,
  adjustPartsInventory,
  checkAvailability,
  computeVehicleMetrics,
  syncLeadTimeline,
  syncVehicle,
};
