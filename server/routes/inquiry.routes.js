const router = require('express').Router();
const { verifyToken, requireRole } = require('../middleware/auth.middleware');
const {
  createInquiry, getMyInquiries, getAgentInquiries,
  replyToInquiry, updateViewing, closeInquiry,
} = require('../controllers/inquiry.controller');

router.post('/', verifyToken, requireRole('seeker'), createInquiry);
router.get('/my', verifyToken, requireRole('seeker'), getMyInquiries);
router.get('/agent', verifyToken, requireRole('agent'), getAgentInquiries);
router.put('/:id/reply', verifyToken, requireRole('agent'), replyToInquiry);
router.put('/:id/viewing', verifyToken, requireRole('agent'), updateViewing);
router.put('/:id/close', verifyToken, closeInquiry);

module.exports = router;
