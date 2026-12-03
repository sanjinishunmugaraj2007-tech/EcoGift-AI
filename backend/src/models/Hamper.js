const mongoose = require('mongoose');

const hamperItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
      max: [20, 'Maximum 20 units per item inside a single hamper'],
    },
  },
  { _id: false }
);

const hamperSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      trim: true,
      maxlength: 140,
      default: 'Custom Sustainable Hamper',
    },
    items: {
      type: [hamperItemSchema],
      default: [],
    },
    hamperCount: {
      type: Number,
      default: 25,
      min: [1, 'Hamper count must be at least 1'],
    },
    occasion: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'Corporate Events',
    },
    budget: {
      type: Number,
      min: 0,
      default: 0,
    },
    personalization: {
      includeMessageCard: { type: Boolean, default: false },
      message: { type: String, trim: true, maxlength: 500, default: '' },
      includeBranding: { type: Boolean, default: false },
      brandingNotes: { type: String, trim: true, maxlength: 500, default: '' },
      logoUrl: { type: String, trim: true, default: '' },
    },
    includeEcoPackaging: {
      type: Boolean,
      default: true,
    },
    unitSubtotal: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['draft', 'quoted', 'ordered'],
      default: 'draft',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Hamper', hamperSchema);
