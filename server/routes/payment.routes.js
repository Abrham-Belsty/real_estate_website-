const router = require('express').Router();
const { verifyToken, requireRole } = require('../middleware/auth.middleware');
const {
  initiatePayment, verifyPaymentStatus, webhook, getMyPayments,
} = require('../controllers/payment.controller');

// Webhook must use raw body — handled in app.js
router.post('/webhook', webhook);

router.post('/initiate', verifyToken, requireRole('agent'), initiatePayment);
router.get('/verify/:ref', verifyToken, requireRole('agent'), verifyPaymentStatus);
router.get('/my', verifyToken, requireRole('agent'), getMyPayments);

module.exports = router;
