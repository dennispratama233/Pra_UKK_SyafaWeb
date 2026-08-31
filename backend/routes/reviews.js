const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/ReviewController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// GET /api/reviews/product/:productId
router.get('/product/:productId', (req, res) => reviewController.getByProduct(req, res));

// POST /api/reviews
router.post('/', authenticateToken, (req, res) => reviewController.store(req, res));

// GET /api/reviews (Admin)
router.get('/', authenticateToken, requireAdmin, (req, res) => reviewController.adminIndex(req, res));

// DELETE /api/reviews/:id (Admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => reviewController.destroy(req, res));

module.exports = router;
