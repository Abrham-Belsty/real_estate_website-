const mongoose = require('mongoose');

const coordinatesSchema = new mongoose.Schema({
  lat: { type: Number },
  lng: { type: Number },
}, { _id: false });

const locationSchema = new mongoose.Schema({
  region: { type: String, required: true },
  city: { type: String, required: true },
  subCity: { type: String, default: '' },
  address: { type: String, default: '' },
  coordinates: { type: coordinatesSchema },
}, { _id: false });

const poiSchema = new mongoose.Schema({
  name: { type: String },
  distance: { type: Number }, // km
}, { _id: false });

const neighborhoodSchema = new mongoose.Schema({
  schools: [poiSchema],
  hospitals: [poiSchema],
  markets: [poiSchema],
  transport: [poiSchema],
}, { _id: false });

const propertySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  location: { type: locationSchema, required: true },
  propertyType: {
    type: String,
    enum: ['villa', 'apartment', 'land', 'commercial'],
    required: true,
  },
  status: {
    type: String,
    enum: ['for_sale', 'for_rent', 'sold'],
    required: true,
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending',
  },
  rejectionReason: { type: String, default: '' },
  bedrooms: { type: Number, min: 0 },
  bathrooms: { type: Number, min: 0 },
  area: { type: Number, min: 0 }, // sqm
  amenities: [{ type: String }],
  images: [{ type: String }], // Cloudinary URLs
  videoTourUrl: { type: String, default: '' },
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  viewCount: { type: Number, default: 0 },
  viewedIps: [{ type: String }], // for unique view tracking
  isFeatured: { type: Boolean, default: false },
  featuredUntil: { type: Date },
  neighborhoodData: { type: neighborhoodSchema, default: () => ({}) },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date },
}, { timestamps: true });

// Indexes
propertySchema.index({ price: 1 });
propertySchema.index({ propertyType: 1 });
propertySchema.index({ status: 1 });
propertySchema.index({ verificationStatus: 1 });
propertySchema.index({ agentId: 1 });
propertySchema.index({ 'location.region': 1 });
propertySchema.index({ 'location.city': 1 });
propertySchema.index({ isFeatured: -1 });
propertySchema.index({ isDeleted: 1 });
propertySchema.index({ createdAt: -1 });
propertySchema.index({ title: 'text', description: 'text', 'location.address': 'text' });

module.exports = mongoose.model('Property', propertySchema);
