const express = require('express');
const router = express.Router();
const leadController = require('../controllers/leadController');
const { requireAdmin, requireAuth } = require('../middleware/auth');

router.get('/', leadController.getLeads);
router.post('/', requireAuth, requireAdmin, leadController.createLead);
router.post('/simulate-third-party', requireAuth, requireAdmin, leadController.simulateThirdPartyLead);
router.put('/:id', requireAuth, requireAdmin, leadController.updateLead);
router.delete('/:id', requireAuth, requireAdmin, leadController.deleteLead);
router.post('/:id/tasks', requireAuth, requireAdmin, leadController.addTask);

module.exports = router;
