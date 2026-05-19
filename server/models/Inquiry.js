const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema({
  propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ['pending', 'responded', 'closed'], default: 'pending' },
  viewingRequested: { type: Boolean, default: false },
  viewingDate: { type: Date },
  viewingConfirmed: { type: Boolean, default: false },
  agentReply: { type: String, default: '' },
  repliedAt: { type: Date },
}, { timestamps: true });

inquirySchema.index({ propertyId: 1 });
inquirySchema.index({ userId: 1 });
inquirySchema.index({ status: 1 });

module.exports = mongoose.model('Inquiry', inquirySchema);
