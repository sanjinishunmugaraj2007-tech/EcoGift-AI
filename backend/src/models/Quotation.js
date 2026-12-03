const mongoose = require('mongoose');

const itemSnapshotSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    productCode: { type: String, required: true },
    name: { type: String, required: true },
    categoryName: { type: String, default: 'General' },
    material: { type: String, default: '' },
    sustainabilityScore: { type: Number, default: 0 },
    image: { type: String, default: '' },
    unitPrice: { type: Number, required: true, min: 0 },
    quantityPerHamper: { type: Number, required: true, min: 1 },
    lineTotalPerHamper: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const quotationSchema = new mongoose.Schema(
  {
    quotationNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    hamperId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hamper',
      required: true,
    },
    occasion: {
      type: String,
      trim: true,
      default: 'Corporate Events',
    },
    recipientCount: {
      type: Number,
      required: true,
      min: 1,
    },
    customerSnapshot: {
      name: { type: String, required: true },
      companyName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },
    itemsSnapshot: {
      type: [itemSnapshotSchema],
      required: true,
    },
    personalizationSnapshot: {
      includeMessageCard: { type: Boolean, default: false },
      message: { type: String, default: '' },
      includeBranding: { type: Boolean, default: false },
      brandingNotes: { type: String, default: '' },
      logoUrl: { type: String, default: '' },
      includeEcoPackaging: { type: Boolean, default: true },
    },
    unitHamperPrice: { type: Number, required: true, min: 0 },
    subtotal: { type: Number, required: true, min: 0 },
    personalizationCharge: { type: Number, default: 0, min: 0 },
    packagingCharge: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    tax: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['Generated', 'Reviewed', 'Approved', 'Converted', 'Expired'],
      default: 'Generated',
      index: true,
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    validUntil: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Quotation', quotationSchema);
