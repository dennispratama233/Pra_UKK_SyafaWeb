const express = require('express');
const router = express.Router();
const authController = require('../controllers/AuthController');
const { authenticateToken } = require('../middleware/auth');

// POST /api/auth/register
router.post('/register', (req, res) => authController.register(req, res));

// POST /api/auth/login
router.post('/login', (req, res) => authController.login(req, res));

// GET /api/auth/me
router.get('/me', authenticateToken, (req, res) => authController.me(req, res));

// PUT /api/auth/profile
router.put('/profile', authenticateToken, (req, res) => authController.updateProfile(req, res));

// PUT /api/auth/password
router.put('/password', authenticateToken, (req, res) => authController.updatePassword(req, res));

module.exports = router;
