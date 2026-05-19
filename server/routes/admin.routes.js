const router = require('express').Router();
const { verifyToken, requireRole } = require('../middleware/auth.middleware');
const {
  getPendingListings, verifyListing,
  getUnverifiedAgents, verifyAgentTin,
  getFeaturedSubscriptions, overrideFeatured,
  getRevenue, getAllUsers, updateUserStatus, getDashboardStats,
} = require('../controllers/admin.controller');

const adminOnly = [verifyToken, requireRole('admin')];

router.get('/stats', ...adminOnly, getDashboardStats);
router.get('/listings/pending', ...adminOnly, getPendingListings);
router.put('/listings/:id/verify', ...adminOnly, verifyListing);
router.get('/agents/unverified', ...adminOnly, getUnverifiedAgents);
router.put('/agents/:id/tin', ...adminOnly, verifyAgentTin);
router.get('/featured', ...adminOnly, getFeaturedSubscriptions);
router.put('/agents/:id/featured', ...adminOnly, overrideFeatured);
router.get('/revenue', ...adminOnly, getRevenue);
router.get('/users', ...adminOnly, getAllUsers);
router.put('/users/:id/status', ...adminOnly, updateUserStatus);

module.exports = router;
