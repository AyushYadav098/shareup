const express = require('express');
const router = express.Router();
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

// GET profile
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch { res.status(500).json({ message: 'Server error' }); }
});

// UPDATE profile
router.put('/', protect, upload.single('profilePic'), async (req, res) => {
  try {
    const { name, hostel, year } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    if (hostel) user.hostel = hostel;
    if (year) user.year = year;
    if (req.file) user.profilePic = `/uploads/${req.file.filename}`;
    await user.save();
    const updated = await User.findById(user._id).select('-password');
    res.json(updated);
  } catch { res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;