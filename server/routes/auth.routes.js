const router = require('express').Router();
const { authLimiter } = require('../middleware/rateLimit.middleware');
const {
  register, login, logout, refresh,
  forgotPassword, resetPassword, verifyEmail,
} = require('../controllers/auth.controller');

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/logout', logout);
router.post('/refresh', refresh);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password', authLimiter, resetPassword);
router.get('/verify-email/:token', verifyEmail);

module.exports = router;
