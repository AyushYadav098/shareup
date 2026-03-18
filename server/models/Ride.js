const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema({
  author:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:        { type: String, enum: ['give', 'request'], required: true },
  from:        { type: String, required: true, trim: true },
  to:          { type: String, required: true, trim: true },
  date:        { type: String, required: true },
  time:        { type: String, required: true },
  seats:       { type: Number, required: true, min: 1 },
  cost:        { type: Number, default: 0 },
  phone:       { type: String, required: true },
  description: { type: String, default: '' },
  isAvailable: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Ride', rideSchema);