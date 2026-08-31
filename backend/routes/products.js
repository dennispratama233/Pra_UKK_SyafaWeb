const express = require('express');
const router = express.Router();
const productController = require('../controllers/ProductController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// GET /api/products (public)
router.get('/', (req, res) => productController.index(req, res));

// GET /api/products/:id
router.get('/:id', (req, res) => productController.show(req, res));

// POST /api/products (Admin)
router.post('/', authenticateToken, requireAdmin, (req, res) => productController.store(req, res));

// PUT /api/products/:id (Admin)
router.put('/:id', authenticateToken, requireAdmin, (req, res) => productController.update(req, res));

// DELETE /api/products/:id (Admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => productController.destroy(req, res));

module.exports = router;
