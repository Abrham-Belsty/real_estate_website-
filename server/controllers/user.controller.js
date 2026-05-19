const User = require('../models/User');
const Property = require('../models/Property');
const SavedSearch = require('../models/SavedSearch');
const { cloudinary } = require('../config/cloudinary');

// GET /users/profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-passwordHash -emailVerifyToken -resetPasswordOtp -resetPasswordExpires -loginAttempts -lockUntil');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /users/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, bio, agencyName } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (phone) updates.phone = phone;
    if (bio !== undefined) updates.bio = bio;
    if (agencyName !== undefined) updates.agencyName = agencyName;

    if (req.file) {
      // Delete old photo from Cloudinary
      if (req.user.profilePhoto) {
        const publicId = req.user.profilePhoto.split('/').slice(-2).join('/').split('.')[0];
        await cloudinary.uploader.destroy(publicId).catch(console.error);
      }
      updates.profilePhoto = req.file.path;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true })
      .select('-passwordHash');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /users/:id/public
exports.getPublicProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('name profilePhoto bio agencyName tinVerified role createdAt');
    if (!user || user.role === 'admin') return res.status(404).json({ message: 'User not found' });

    const listings = await Property.find({
      agentId: req.params.id,
      isDeleted: false,
      verificationStatus: 'verified',
    }).sort({ isFeatured: -1, createdAt: -1 }).limit(20).lean();

    res.json({ user, listings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /users/saved-properties
exports.getSavedProperties = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedProperties',
      match: {},
      select: 'title price location propertyType status images isFeatured verificationStatus isDeleted',
    });
    res.json(user.savedProperties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /users/saved-searches
exports.createSavedSearch = async (req, res) => {
  try {
    const count = await SavedSearch.countDocuments({ userId: req.user._id });
    if (count >= 10) return res.status(400).json({ message: 'Maximum 10 saved searches allowed' });

    const { name, filters } = req.body;
    const savedSearch = new SavedSearch({ userId: req.user._id, name, filters });
    await savedSearch.save();
    res.status(201).json(savedSearch);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /users/saved-searches
exports.getSavedSearches = async (req, res) => {
  try {
    const searches = await SavedSearch.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(searches);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /users/saved-searches/:id
exports.deleteSavedSearch = async (req, res) => {
  try {
    const search = await SavedSearch.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!search) return res.status(404).json({ message: 'Saved search not found' });
    res.json({ message: 'Saved search deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
