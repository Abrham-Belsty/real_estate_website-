const Property = require('../models/Property');
const User = require('../models/User');
const { cloudinary } = require('../config/cloudinary');
const { buildPropertyQuery } = require('../utils/queryBuilder');

// POST /properties
exports.createProperty = async (req, res) => {
  try {
    const {
      title, description, price, location, propertyType, status,
      bedrooms, bathrooms, area, amenities, videoTourUrl,
    } = req.body;

    // ── Free tier check ──────────────────────────────────
    // Count agent's existing active listings
    const existingCount = await Property.countDocuments({
      agentId: req.user._id,
      isDeleted: false,
    });

    const FREE_LISTING_LIMIT = 1;
    const hasPaidPlan = req.user.featuredPlan?.expiresAt &&
      new Date(req.user.featuredPlan.expiresAt) > new Date();

    if (existingCount >= FREE_LISTING_LIMIT && !hasPaidPlan) {
      return res.status(403).json({
        message: 'Free plan allows only 1 listing. Upgrade to add more.',
        requiresUpgrade: true,
        currentCount: existingCount,
        limit: FREE_LISTING_LIMIT,
      });
    }
    // ────────────────────────────────────────────────────

    const images = req.files ? req.files.map(f => f.path) : [];

    const property = new Property({
      title, description,
      price: Number(price),
      location: typeof location === 'string' ? JSON.parse(location) : location,
      propertyType, status,
      bedrooms: bedrooms ? Number(bedrooms) : undefined,
      bathrooms: bathrooms ? Number(bathrooms) : undefined,
      area: area ? Number(area) : undefined,
      amenities: amenities ? (Array.isArray(amenities) ? amenities : JSON.parse(amenities)) : [],
      images,
      videoTourUrl: videoTourUrl || '',
      agentId: req.user._id,
    });

    await property.save();
    res.status(201).json({ message: 'Property created successfully', property });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /properties/:id
exports.getProperty = async (req, res) => {
  try {
    const property = await Property.findOne({
      _id: req.params.id,
      isDeleted: false,
    }).populate('agentId', 'name email phone profilePhoto bio agencyName tinVerified');

    if (!property) return res.status(404).json({ message: 'Property not found' });

    // Increment view count (unique by IP)
    const ip = req.ip || req.headers['x-forwarded-for'];
    const userId = req.user?._id?.toString();
    const viewKey = userId || ip;

    if (!property.viewedIps.includes(viewKey)) {
      property.viewedIps.push(viewKey);
      property.viewCount += 1;
      await property.save();
    }

    res.json(property);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /properties/:id
exports.updateProperty = async (req, res) => {
  try {
    const property = await Property.findOne({ _id: req.params.id, isDeleted: false });
    if (!property) return res.status(404).json({ message: 'Property not found' });
    if (property.agentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this property' });
    }

    const updates = { ...req.body };
    if (updates.location && typeof updates.location === 'string') {
      updates.location = JSON.parse(updates.location);
    }
    if (updates.amenities && typeof updates.amenities === 'string') {
      updates.amenities = JSON.parse(updates.amenities);
    }

    // Reset verification on edit
    updates.verificationStatus = 'pending';
    updates.updatedAt = new Date();

    Object.assign(property, updates);
    await property.save();

    res.json({ message: 'Property updated', property });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /properties/:id (soft delete)
exports.deleteProperty = async (req, res) => {
  try {
    const property = await Property.findOne({ _id: req.params.id, isDeleted: false });
    if (!property) return res.status(404).json({ message: 'Property not found' });
    if (property.agentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    property.isDeleted = true;
    property.deletedAt = new Date();
    await property.save();

    res.json({ message: 'Property deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /properties/:id/images
exports.uploadImages = async (req, res) => {
  try {
    const property = await Property.findOne({ _id: req.params.id, isDeleted: false });
    if (!property) return res.status(404).json({ message: 'Property not found' });
    if (property.agentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (property.images.length + req.files.length > 20) {
      return res.status(400).json({ message: 'Maximum 20 images allowed' });
    }

    const newImages = req.files.map(f => f.path);
    property.images.push(...newImages);
    await property.save();

    res.json({ message: 'Images uploaded', images: property.images });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /properties/:id/images/:imgIndex
exports.deleteImage = async (req, res) => {
  try {
    const property = await Property.findOne({ _id: req.params.id, isDeleted: false });
    if (!property) return res.status(404).json({ message: 'Property not found' });
    if (property.agentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const imgUrl = req.body.imageUrl;
    if (!imgUrl) return res.status(400).json({ message: 'imageUrl required' });

    // Extract public_id from Cloudinary URL and delete
    const publicId = imgUrl.split('/').slice(-2).join('/').split('.')[0];
    await cloudinary.uploader.destroy(publicId).catch(console.error);

    property.images = property.images.filter(img => img !== imgUrl);
    await property.save();

    res.json({ message: 'Image deleted', images: property.images });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /properties/agent/my-listings
exports.getMyListings = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const query = { agentId: req.user._id, isDeleted: false };
    const total = await Property.countDocuments(query);
    const properties = await Property.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const hasPaidPlan = req.user.featuredPlan?.expiresAt &&
      new Date(req.user.featuredPlan.expiresAt) > new Date();

    res.json({
      properties, total, page, pages: Math.ceil(total / limit),
      quota: {
        used: total,
        limit: hasPaidPlan ? null : 1,   // null = unlimited
        hasPaidPlan,
        canAddMore: hasPaidPlan || total < 1,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /properties/:id/save (toggle)
exports.toggleSave = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const propertyId = req.params.id;
    const idx = user.savedProperties.indexOf(propertyId);

    if (idx === -1) {
      user.savedProperties.push(propertyId);
      await user.save();
      return res.json({ saved: true, message: 'Property saved' });
    } else {
      user.savedProperties.splice(idx, 1);
      await user.save();
      return res.json({ saved: false, message: 'Property unsaved' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /properties/compare?ids=id1,id2,id3,id4
exports.compareProperties = async (req, res) => {
  try {
    const ids = req.query.ids ? req.query.ids.split(',').slice(0, 4) : [];
    if (ids.length < 2) return res.status(400).json({ message: 'Provide at least 2 property IDs' });

    const properties = await Property.find({
      _id: { $in: ids },
      isDeleted: false,
    }).populate('agentId', 'name phone profilePhoto');

    res.json(properties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /properties/agent/:agentId/public
exports.getAgentPublicListings = async (req, res) => {
  try {
    const properties = await Property.find({
      agentId: req.params.agentId,
      isDeleted: false,
      verificationStatus: 'verified',
    }).sort({ isFeatured: -1, createdAt: -1 }).limit(20).lean();

    res.json(properties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
