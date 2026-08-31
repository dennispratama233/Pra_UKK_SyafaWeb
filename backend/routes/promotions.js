const express = require('express');
const router = express.Router();
const promotionController = require('../controllers/PromotionController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// GET /api/promotions
router.get('/', (req, res) => promotionController.index(req, res));

// POST /api/promotions/check
router.post('/check', (req, res) => promotionController.check(req, res));

// POST /api/promotions (Admin)
router.post('/', authenticateToken, requireAdmin, (req, res) => promotionController.store(req, res));

// PUT /api/promotions/:id (Admin)
router.put('/:id', authenticateToken, requireAdmin, (req, res) => promotionController.update(req, res));

// DELETE /api/promotions/:id (Admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => promotionController.destroy(req, res));

module.exports = router;
