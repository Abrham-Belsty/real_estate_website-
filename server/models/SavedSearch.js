const mongoose = require('mongoose');

const savedSearchSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  filters: {
    keyword: String,
    priceMin: Number,
    priceMax: Number,
    propertyType: [String],
    status: String,
    region: String,
    city: String,
    subCity: String,
    bedroomsMin: Number,
    bathroomsMin: Number,
    areaMin: Number,
    areaMax: Number,
  },
  lastAlertSent: { type: Date },
}, { timestamps: true });

savedSearchSchema.index({ userId: 1 });

module.exports = mongoose.model('SavedSearch', savedSearchSchema);
