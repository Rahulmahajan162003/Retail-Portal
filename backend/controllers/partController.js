const Part = require('../models/Part');

exports.getParts = async (req, res) => {
  try {
    const parts = await Part.find().sort({ stock: 1, name: 1 });
    const lowStock = parts.filter((part) => part.stock <= part.minThreshold);
    res.json({ parts, lowStock });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createPart = async (req, res) => {
  try {
    const part = await Part.create(req.body);
    res.status(201).json(part);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updatePart = async (req, res) => {
  try {
    const part = await Part.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(part);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deletePart = async (req, res) => {
  try {
    await Part.findByIdAndDelete(req.params.id);
    res.json({ message: 'Part deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.searchCatalog = async (req, res) => {
  try {
    const q = req.query.q || '';
    const parts = await Part.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { partNumber: { $regex: q, $options: 'i' } },
        { compatibleModels: { $elemMatch: { $regex: q, $options: 'i' } } },
      ],
    }).limit(12);

    res.json(parts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
