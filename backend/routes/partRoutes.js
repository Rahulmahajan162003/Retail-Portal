const express = require('express');
const router = express.Router();
const partController = require('../controllers/partController');
const { requireAdmin, requireAuth } = require('../middleware/auth');

router.get('/', partController.getParts);
router.get('/catalog/search', partController.searchCatalog);
router.post('/', requireAuth, requireAdmin, partController.createPart);
router.put('/:id', requireAuth, requireAdmin, partController.updatePart);
router.delete('/:id', requireAuth, requireAdmin, partController.deletePart);

module.exports = router;
