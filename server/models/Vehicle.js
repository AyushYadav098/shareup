const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  author:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:            { type: String, required: true, trim: true },
  company:         { type: String, required: true, trim: true },
  description:     { type: String, default: '' },
  ratePerHour:     { type: Number, required: true },
  petrolIncluded:  { type: Boolean, default: false },
  phone:           { type: String, required: true },
  isAvailable:     { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Vehicle', vehicleSchema);