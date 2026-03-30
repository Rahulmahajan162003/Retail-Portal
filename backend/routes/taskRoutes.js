const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { requireAdmin, requireAuth } = require('../middleware/auth');

router.get('/', taskController.getTasks);
router.post('/', requireAuth, requireAdmin, taskController.createTask);
router.put('/:id', requireAuth, requireAdmin, taskController.updateTask);
router.delete('/:id', requireAuth, requireAdmin, taskController.deleteTask);

module.exports = router;
