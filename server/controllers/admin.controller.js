const Property = require('../models/Property');
const User = require('../models/User');
const Payment = require('../models/Payment');
const { sendEmail, listingStatusTemplate } = require('../services/email.service');

// GET /admin/listings/pending
exports.getPendingListings = async (req, res) => {
  try {
    const { propertyType, region, page = 1, limit = 20 } = req.query;
    const query = { verificationStatus: 'pending', isDeleted: false };
    if (propertyType) query.propertyType = propertyType;
    if (region) query['location.region'] = region;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [listings, total] = await Promise.all([
      Property.find(query)
        .populate('agentId', 'name email phone tinVerified')
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Property.countDocuments(query),
    ]);

    res.json({ listings, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /admin/listings/:id/verify
exports.verifyListing = async (req, res) => {
  try {
    const { status, reason } = req.body; // status: 'verified' | 'rejected'
    if (!['verified', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be verified or rejected' });
    }

    const property = await Property.findById(req.params.id).populate('agentId', 'name email');
    if (!property) return res.status(404).json({ message: 'Property not found' });

    property.verificationStatus = status;
    if (status === 'rejected') property.rejectionReason = reason || '';
    await property.save();

    await sendEmail({
      to: property.agentId.email,
      subject: `Your listing "${property.title}" has been ${status}`,
      html: listingStatusTemplate(property.agentId.name, property.title, status, reason),
    }).catch(console.error);

    res.json({ message: `Listing ${status}`, property });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /admin/agents/unverified
exports.getUnverifiedAgents = async (req, res) => {
  try {
    const agents = await User.find({ role: 'agent', tinVerified: false, isActive: true })
      .select('name email phone tinNumber agencyName createdAt')
      .sort({ createdAt: 1 });
    res.json(agents);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /admin/agents/:id/tin
exports.verifyAgentTin = async (req, res) => {
  try {
    const { verified } = req.body;
    const agent = await User.findOne({ _id: req.params.id, role: 'agent' });
    if (!agent) return res.status(404).json({ message: 'Agent not found' });

    agent.tinVerified = !!verified;
    await agent.save();

    res.json({ message: `TIN ${verified ? 'verified' : 'rejected'}`, agent });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /admin/featured
exports.getFeaturedSubscriptions = async (req, res) => {
  try {
    const agents = await User.find({
      role: 'agent',
      'featuredPlan.expiresAt': { $gt: new Date() },
    }).select('name email featuredPlan agencyName');
    res.json(agents);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /admin/agents/:id/featured
exports.overrideFeatured = async (req, res) => {
  try {
    const { plan, slotsTotal, expiresAt } = req.body;
    const agent = await User.findOne({ _id: req.params.id, role: 'agent' });
    if (!agent) return res.status(404).json({ message: 'Agent not found' });

    agent.featuredPlan = {
      plan: plan || agent.featuredPlan?.plan,
      slotsTotal: slotsTotal !== undefined ? slotsTotal : agent.featuredPlan?.slotsTotal,
      slotsUsed: agent.featuredPlan?.slotsUsed || 0,
      expiresAt: expiresAt ? new Date(expiresAt) : agent.featuredPlan?.expiresAt,
    };
    await agent.save();

    res.json({ message: 'Featured plan updated', agent });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /admin/revenue
exports.getRevenue = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    const monthlyRevenue = await Payment.aggregate([
      { $match: { status: 'success', createdAt: { $gte: new Date(`${year}-01-01`), $lte: new Date(`${year}-12-31`) } } },
      { $group: { _id: { month: { $month: '$createdAt' }, plan: '$plan' }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { '_id.month': 1 } },
    ]);

    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'success' } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]);

    const activeSubscriptions = await User.countDocuments({
      role: 'agent',
      'featuredPlan.expiresAt': { $gt: new Date() },
    });

    const planBreakdown = await Payment.aggregate([
      { $match: { status: 'success' } },
      { $group: { _id: '$plan', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]);

    res.json({
      monthlyRevenue,
      totalRevenue: totalRevenue[0] || { total: 0, count: 0 },
      activeSubscriptions,
      planBreakdown,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const query = {};
    if (role) query.role = role;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [users, total] = await Promise.all([
      User.find(query).select('-passwordHash').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      User.countDocuments(query),
    ]);
    res.json({ users, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /admin/users/:id/status
exports.updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true }).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: `User ${isActive ? 'activated' : 'deactivated'}`, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /admin/stats
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalListings, pendingListings, verifiedListings,
      totalUsers, totalAgents, totalSeekers,
      totalRevenue,
    ] = await Promise.all([
      Property.countDocuments({ isDeleted: false }),
      Property.countDocuments({ verificationStatus: 'pending', isDeleted: false }),
      Property.countDocuments({ verificationStatus: 'verified', isDeleted: false }),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'agent', isActive: true }),
      User.countDocuments({ role: 'seeker', isActive: true }),
      Payment.aggregate([{ $match: { status: 'success' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    ]);

    res.json({
      listings: { total: totalListings, pending: pendingListings, verified: verifiedListings },
      users: { total: totalUsers, agents: totalAgents, seekers: totalSeekers },
      revenue: totalRevenue[0]?.total || 0,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
