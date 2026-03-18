const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:            { type: String, required: true, trim: true },
  rollNo:          { type: String, required: true, unique: true, uppercase: true },
  email:           { type: String, required: true, unique: true, lowercase: true },
  emailVerified:   { type: Boolean, default: false },
  mobile:          { type: String, required: true, unique: true },
  mobileVerified:  { type: Boolean, default: false },
  hostel:          { type: String, required: true },
  year:            { type: String, required: true, enum: ['1st Year','2nd Year','3rd Year','4th Year'] },
  profilePic:      { type: String, default: '' },
  password:        { type: String, required: true, minlength: 6 },
  emailOtp:        String,
  emailOtpExpiry:  Date,
  mobileOtp:       String,
  mobileOtpExpiry: Date,
}, { timestamps: true });

userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function(entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);