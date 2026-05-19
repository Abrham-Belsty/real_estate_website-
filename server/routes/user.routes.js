const router = require('express').Router();
const { verifyToken, requireRole } = require('../middleware/auth.middleware');
const { upload } = require('../config/cloudinary');
const {
  getProfile, updateProfile, getPublicProfile,
  getSavedProperties, createSavedSearch, getSavedSearches, deleteSavedSearch,
} = require('../controllers/user.controller');

router.get('/profile', verifyToken, getProfile);
router.put('/profile', verifyToken, upload.single('profilePhoto'), updateProfile);
router.get('/saved-properties', verifyToken, requireRole('seeker'), getSavedProperties);
router.post('/saved-searches', verifyToken, requireRole('seeker'), createSavedSearch);
router.get('/saved-searches', verifyToken, requireRole('seeker'), getSavedSearches);
router.delete('/saved-searches/:id', verifyToken, requireRole('seeker'), deleteSavedSearch);
router.get('/:id/public', getPublicProfile);

module.exports = router;
