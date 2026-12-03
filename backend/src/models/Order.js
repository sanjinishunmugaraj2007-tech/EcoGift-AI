const mongoose = require('mongoose');

const orderItemSnapshotSchema = new mongoose.Schema(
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
    totalProductUnits: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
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
    quotationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quotation',
      default: null,
    },
    hamperId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hamper',
      default: null,
    },
    companyName: { type: String, required: true, trim: true },
    contactPerson: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    occasion: { type: String, default: 'Corporate Events', trim: true },
    itemsSnapshot: {
      type: [orderItemSnapshotSchema],
      required: true,
    },
    deliveryAddress: {
      street: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      postalCode: { type: String, required: true, trim: true },
      country: { type: String, default: 'India', trim: true },
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Number of hampers must be at least 1'],
    },
    requestedDeliveryDate: {
      type: Date,
      required: true,
    },
    customizationInstructions: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    personalizationSnapshot: {
      includeMessageCard: { type: Boolean, default: false },
      message: { type: String, default: '' },
      includeBranding: { type: Boolean, default: false },
      brandingNotes: { type: String, default: '' },
      logoUrl: { type: String, default: '' },
      includeEcoPackaging: { type: Boolean, default: true },
    },
    pricingSnapshot: {
      unitHamperPrice: { type: Number, required: true },
      subtotal: { type: Number, required: true },
      personalizationCharge: { type: Number, default: 0 },
      packagingCharge: { type: Number, default: 0 },
      discount: { type: Number, default: 0 },
      tax: { type: Number, required: true },
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    orderStatus: {
      type: String,
      enum: [
        'Pending',
        'Approved',
        'Processing',
        'Shipped',
        'Delivered',
        'Cancelled',
        'Rejected',
      ],
      default: 'Pending',
      index: true,
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: 800,
      default: '',
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        note: { type: String, default: '' },
        updatedAt: { type: Date, default: Date.now },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
