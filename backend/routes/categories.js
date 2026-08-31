const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/CategoryController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// GET /api/categories
router.get('/', (req, res) => categoryController.index(req, res));

// POST /api/categories (Admin)
router.post('/', authenticateToken, requireAdmin, (req, res) => categoryController.store(req, res));

// PUT /api/categories/:id (Admin)
router.put('/:id', authenticateToken, requireAdmin, (req, res) => categoryController.update(req, res));

// DELETE /api/categories/:id (Admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => categoryController.destroy(req, res));

module.exports = router;
