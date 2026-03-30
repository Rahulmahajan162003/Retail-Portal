const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const { requireAdmin, requireAuth } = require('../middleware/auth');

router.get('/', serviceController.getAppointments);
router.get('/availability', serviceController.getAvailability);
router.get('/catalog', serviceController.partsCatalog);
router.post('/', requireAuth, requireAdmin, serviceController.createAppointment);
router.put('/:id', requireAuth, requireAdmin, serviceController.updateAppointment);
router.delete('/:id', requireAuth, requireAdmin, serviceController.deleteAppointment);

module.exports = router;
