const router = require('express').Router();
const { verifyToken, requireRole, optionalAuth } = require('../middleware/auth.middleware');
const { upload } = require('../config/cloudinary');
const { uploadLimiter } = require('../middleware/rateLimit.middleware');
const {
  createProperty, getProperty, updateProperty, deleteProperty,
  uploadImages, deleteImage, getMyListings, toggleSave,
  compareProperties, getAgentPublicListings,
} = require('../controllers/property.controller');

// ── Specific routes MUST come before /:id wildcard ──────

// Agent: get own listings
router.get('/agent/my-listings', verifyToken, requireRole('agent'), getMyListings);

// Public: compare multiple properties
router.get('/compare', compareProperties);

// Public: agent's public listings
router.get('/agent/:agentId/public', getAgentPublicListings);

// ── Wildcard route ───────────────────────────────────────
router.get('/:id', optionalAuth, getProperty);

// ── Mutating routes ──────────────────────────────────────
router.post('/', verifyToken, requireRole('agent'), uploadLimiter, upload.array('images', 20), createProperty);
router.put('/:id', verifyToken, requireRole('agent'), updateProperty);
router.delete('/:id', verifyToken, requireRole('agent'), deleteProperty);
router.post('/:id/images', verifyToken, requireRole('agent'), uploadLimiter, upload.array('images', 20), uploadImages);
router.delete('/:id/images', verifyToken, requireRole('agent'), deleteImage);
router.post('/:id/save', verifyToken, requireRole('seeker'), toggleSave);

module.exports = router;
