const express = require('express');
const router = express.Router();
const dealController = require('../controllers/dealController');
const { requireAdmin, requireAuth } = require('../middleware/auth');

router.get('/', dealController.getDeals);
router.post('/', requireAuth, requireAdmin, dealController.createDeal);
router.put('/:id', requireAuth, requireAdmin, dealController.updateDeal);
router.delete('/:id', requireAuth, requireAdmin, dealController.deleteDeal);
router.post('/credit-check', requireAuth, requireAdmin, dealController.runCreditCheck);

module.exports = router;
