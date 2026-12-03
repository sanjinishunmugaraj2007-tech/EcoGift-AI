const express = require('express');
const { register, loginUser, loginAdmin, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authRateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, loginUser);
router.post('/admin/login', authRateLimiter, loginAdmin);
router.get('/me', protect, getMe);

module.exports = router;
