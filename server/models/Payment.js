const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan: { type: String, enum: ['basic', 'professional', 'enterprise'], required: true },
  amount: { type: Number, required: true },
  chapaRef: { type: String },
  chapaCheckoutUrl: { type: String },
  status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
  activatedAt: { type: Date },
  expiresAt: { type: Date },
}, { timestamps: true });

paymentSchema.index({ agentId: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ chapaRef: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Payment', paymentSchema);
