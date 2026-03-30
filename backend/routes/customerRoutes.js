const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const { requireAdmin, requireAuth } = require('../middleware/auth');

router.get('/', customerController.getCustomers);
router.post('/', requireAuth, requireAdmin, customerController.createCustomer);
router.put('/:id', requireAuth, requireAdmin, customerController.updateCustomer);
router.delete('/:id', requireAuth, requireAdmin, customerController.deleteCustomer);
router.get('/:id', customerController.getCustomerById);

module.exports = router;
