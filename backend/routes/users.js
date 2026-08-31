const express = require('express');
const router = express.Router();
const userController = require('../controllers/UserController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// GET /api/users (Admin)
router.get('/', authenticateToken, requireAdmin, (req, res) => userController.index(req, res));

// PUT /api/users/:id/status (Admin)
router.put('/:id/status', authenticateToken, requireAdmin, (req, res) => userController.updateStatus(req, res));

// DELETE /api/users/:id (Admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => userController.destroy(req, res));

module.exports = router;
