const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');
const { requireAdmin, requireAuth } = require('../middleware/auth');

router.get('/', vehicleController.getVehicles);
router.get('/:id', vehicleController.getVehicleById);
router.post('/', requireAuth, requireAdmin, vehicleController.createVehicle);
router.put('/:id', requireAuth, requireAdmin, vehicleController.updateVehicle);
router.delete('/:id', requireAuth, requireAdmin, vehicleController.deleteVehicle);
router.post('/:id/appraise', requireAuth, requireAdmin, vehicleController.runAppraisal);

module.exports = router;
