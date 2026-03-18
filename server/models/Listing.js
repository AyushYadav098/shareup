const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:  { type: String, required: true, trim: true },
  description: { type: String, required: true },
  phone:  { type: String, required: true },
  cost:   { type: Number, default: 0 },
  hasCost: { type: Boolean, default: true },
  boardType: {
    type: String,
    enum: ['services', 'essentials', 'skills'],
    required: true,
  },
  listingType: {
    type: String,
    enum: ['provide', 'request'],
    required: true,
  },
  isAvailable: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Listing', listingSchema);