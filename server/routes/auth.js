const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const multer = require('multer');
const path = require('path');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();
const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

const sendEmailOTP = async (email, otp, name) => {
  await transporter.sendMail({
    from: `"Share Up" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: '📧 Verify your Email – Share Up',
    html: `<div style="font-family:Georgia,serif;max-width:480px;margin:auto;border:1px solid #C9A84C;border-radius:12px;padding:32px;background:#fffdf7">
      <h2 style="color:#8B6914;text-align:center">Share Up – A Covalent Bond</h2>
      <p>Hi <strong>${name}</strong>, your OTP is:</p>
      <div style="text-align:center;margin:24px 0">
        <span style="font-size:36px;font-weight:bold;letter-spacing:8px;color:#C9A84C">${otp}</span>
      </div>
      <p style="color:#999;font-size:12px">Valid for 10 minutes.</p>
    </div>`,
  });
};

// REGISTER
// REGISTER
router.post('/register', upload.single('profilePic'), async (req, res) => {
  try {
    const { name, rollNo, email, mobile, hostel, year, password } = req.body;
    const exists = await User.findOne({
      $or: [{ email }, { rollNo: rollNo.toUpperCase() }, { mobile }]
    });
    if (exists) {
      if (exists.email === email) return res.status(400).json({ message: 'Email already registered' });
      if (exists.rollNo === rollNo.toUpperCase()) return res.status(400).json({ message: 'Roll number already registered' });
      return res.status(400).json({ message: 'Mobile already registered' });
    }
    const profilePic = req.file ? `/uploads/${req.file.filename}` : '';
    const user = await User.create({
      name, rollNo, email, mobile, hostel, year, password, profilePic,
      emailVerified: true,
      mobileVerified: true,
    });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({
      message: 'Registration successful!',
      token,
      user: { id: user._id, name: user.name, email: user.email, rollNo: user.rollNo, hostel: user.hostel, year: user.year, profilePic: user.profilePic }
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Server error' });
  }
});

// VERIFY EMAIL
router.post('/verify-email', async (req, res) => {
  const { userId, otp } = req.body;
  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.emailOtp !== otp || new Date() > user.emailOtpExpiry)
    return res.status(400).json({ message: 'Invalid or expired OTP' });
  user.emailVerified = true;
  user.emailOtp = undefined;
  user.emailOtpExpiry = undefined;
  await user.save();
  res.json({ message: 'Email verified' });
});

// VERIFY MOBILE
router.post('/verify-mobile', async (req, res) => {
  const { userId, otp } = req.body;
  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.mobileOtp !== otp || new Date() > user.mobileOtpExpiry)
    return res.status(400).json({ message: 'Invalid or expired OTP' });
  user.mobileVerified = true;
  user.mobileOtp = undefined;
  user.mobileOtpExpiry = undefined;
  await user.save();
  if (user.emailVerified) {
    const token = generateToken(user._id);
    return res.json({
      message: 'All verified!', token,
      user: { id: user._id, name: user.name, email: user.email, rollNo: user.rollNo, profilePic: user.profilePic },
    });
  }
  res.json({ message: 'Mobile verified. Also verify email.' });
});

// RESEND OTP
router.post('/resend-otp', async (req, res) => {
  const { userId, type } = req.body;
  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const newOtp = generateOTP();
  const expiry = new Date(Date.now() + 10 * 60 * 1000);
  if (type === 'email') {
    user.emailOtp = newOtp; user.emailOtpExpiry = expiry;
    await user.save();
    await sendEmailOTP(user.email, newOtp, user.name);
    return res.json({ message: 'Email OTP resent' });
  } else {
    user.mobileOtp = newOtp; user.mobileOtpExpiry = expiry;
    await user.save();
    console.log(`📱 Resent Mobile OTP for ${user.mobile}: ${newOtp}`);
    return res.json({
      message: 'Mobile OTP resent',
      devMobileOtp: process.env.NODE_ENV === 'development' ? newOtp : undefined,
    });
  }
});

// LOGIN
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    const user = await User.findOne({
      $or: [{ email: identifier.toLowerCase() }, { rollNo: identifier.toUpperCase() }]
    });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });
    if (!user.emailVerified || !user.mobileVerified)
      return res.status(403).json({
        message: 'Please verify your account first',
        userId: user._id,
        emailVerified: user.emailVerified,
        mobileVerified: user.mobileVerified,
      });
    const token = generateToken(user._id);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, rollNo: user.rollNo, hostel: user.hostel, year: user.year, profilePic: user.profilePic },
    });
  } catch { res.status(500).json({ message: 'Server error' }); }
});

// GET ME
router.get('/me', protect, (req, res) => res.json(req.user));

module.exports = router;