const Inquiry = require('../models/Inquiry');
const Property = require('../models/Property');
const User = require('../models/User');
const { sendEmail, inquiryNotificationTemplate } = require('../services/email.service');

// POST /inquiries
exports.createInquiry = async (req, res) => {
  try {
    const { propertyId, message, viewingRequested, viewingDate } = req.body;

    const property = await Property.findOne({ _id: propertyId, isDeleted: false })
      .populate('agentId', 'name email');
    if (!property) return res.status(404).json({ message: 'Property not found' });

    const inquiry = new Inquiry({
      propertyId,
      userId: req.user._id,
      message,
      viewingRequested: !!viewingRequested,
      viewingDate: viewingRequested ? viewingDate : undefined,
    });
    await inquiry.save();

    // Notify agent
    await sendEmail({
      to: property.agentId.email,
      subject: `New inquiry on "${property.title}"`,
      html: inquiryNotificationTemplate(
        property.agentId.name,
        property.title,
        req.user.name,
        message,
        viewingRequested,
        viewingDate
      ),
    }).catch(console.error);

    res.status(201).json({ message: 'Inquiry sent', inquiry });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /inquiries/my
exports.getMyInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find({ userId: req.user._id })
      .populate('propertyId', 'title images price location status')
      .sort({ createdAt: -1 });
    res.json(inquiries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /inquiries/agent
exports.getAgentInquiries = async (req, res) => {
  try {
    const agentProperties = await Property.find({ agentId: req.user._id, isDeleted: false }).select('_id title');
    const propertyIds = agentProperties.map(p => p._id);

    const inquiries = await Inquiry.find({ propertyId: { $in: propertyIds } })
      .populate('userId', 'name email phone profilePhoto')
      .populate('propertyId', 'title images price')
      .sort({ createdAt: -1 });

    res.json(inquiries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /inquiries/:id/reply
exports.replyToInquiry = async (req, res) => {
  try {
    const { reply } = req.body;
    const inquiry = await Inquiry.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('propertyId', 'title agentId');

    if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });
    if (inquiry.propertyId.agentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    inquiry.agentReply = reply;
    inquiry.repliedAt = new Date();
    inquiry.status = 'responded';
    await inquiry.save();

    // Notify seeker
    await sendEmail({
      to: inquiry.userId.email,
      subject: `Agent replied to your inquiry on "${inquiry.propertyId.title}"`,
      html: `<div style="font-family:Inter,sans-serif;background:#0A1128;color:#fff;padding:32px;border-radius:12px;">
        <h2 style="color:#B8860B;">Agent Reply</h2>
        <p>Hi ${inquiry.userId.name},</p>
        <p>The agent has replied to your inquiry on <strong>${inquiry.propertyId.title}</strong>:</p>
        <div style="background:#1a2744;padding:16px;border-radius:8px;">${reply}</div>
      </div>`,
    }).catch(console.error);

    res.json({ message: 'Reply sent', inquiry });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /inquiries/:id/viewing
exports.updateViewing = async (req, res) => {
  try {
    const { confirmed, viewingDate } = req.body;
    const inquiry = await Inquiry.findById(req.params.id)
      .populate('propertyId', 'title agentId');

    if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });
    if (inquiry.propertyId.agentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    inquiry.viewingConfirmed = confirmed;
    if (viewingDate) inquiry.viewingDate = viewingDate;
    await inquiry.save();

    res.json({ message: 'Viewing updated', inquiry });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /inquiries/:id/close
exports.closeInquiry = async (req, res) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id)
      .populate('propertyId', 'agentId');

    if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });

    const isOwner = inquiry.userId.toString() === req.user._id.toString();
    const isAgent = inquiry.propertyId.agentId.toString() === req.user._id.toString();
    if (!isOwner && !isAgent) return res.status(403).json({ message: 'Not authorized' });

    inquiry.status = 'closed';
    await inquiry.save();

    res.json({ message: 'Inquiry closed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
