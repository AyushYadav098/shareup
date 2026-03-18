const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  author:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:       { type: String, required: true, trim: true },
  description: { type: String, required: true },
  phone:       { type: String, required: true },
  resolved:    { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Emergency', emergencySchema);