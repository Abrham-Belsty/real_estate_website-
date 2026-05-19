const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const featuredPlanSchema = new mongoose.Schema({
  plan: { type: String, enum: ['basic', 'professional', 'enterprise'] },
  slotsTotal: { type: Number, default: 0 },
  slotsUsed: { type: Number, default: 0 },
  expiresAt: { type: Date },
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['seeker', 'agent', 'admin'], default: 'seeker' },
  profilePhoto: { type: String, default: '' },
  bio: { type: String, default: '' },
  agencyName: { type: String, default: '' },
  tinNumber: { type: String, default: '' },
  tinVerified: { type: Boolean, default: false },
  savedProperties: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],
  featuredPlan: { type: featuredPlanSchema, default: () => ({}) },
  emailVerified: { type: Boolean, default: false },
  emailVerifyToken: { type: String },
  resetPasswordOtp: { type: String },
  resetPasswordExpires: { type: Date },
  loginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Additional indexes (email unique index is created by schema field above)
userSchema.index({ phone: 1 });
userSchema.index({ role: 1 });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

// Check if account is locked
userSchema.virtual('isLocked').get(function () {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

module.exports = mongoose.model('User', userSchema);
