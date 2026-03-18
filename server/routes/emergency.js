const express = require('express');
const router = express.Router();
const webpush = require('web-push');
const Emergency = require('../models/Emergency');
const Subscription = require('../models/Subscription');
const { protect } = require('../middleware/auth');

webpush.setVapidDetails(
  process.env.VAPID_EMAIL,
  process.env.VAPID_PUBLIC,
  process.env.VAPID_PRIVATE
);

// ── Save push subscription ────────────────────────────────────
router.post('/subscribe', protect, async (req, res) => {
  try {
    const { subscription } = req.body;
    await Subscription.findOneAndUpdate(
      { user: req.user._id },
      { user: req.user._id, subscription },
      { upsert: true, new: true }
    );
    res.json({ message: 'Subscribed to push notifications' });
  } catch { res.status(500).json({ message: 'Server error' }); }
});

// ── GET all emergency requests ────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const emergencies = await Emergency.find()
      .populate('author', 'name rollNo hostel year profilePic mobile')
      .sort({ createdAt: -1 });
    res.json(emergencies);
  } catch { res.status(500).json({ message: 'Server error' }); }
});

// ── POST emergency request + push to ALL users ────────────────
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, phone } = req.body;
    const emergency = await Emergency.create({
      author: req.user._id,
      title,
      description,
      phone,
    });
    await emergency.populate('author', 'name rollNo hostel year profilePic mobile');

    // Push notification to ALL subscribed users
    const subscriptions = await Subscription.find({
      user: { $ne: req.user._id } // don't notify yourself
    });

    const payload = JSON.stringify({
      title: '🚨 Emergency Alert – Share Up',
      body: `${emergency.author.name}: ${title}`,
      url: '/emergency',
    });

    const pushPromises = subscriptions.map(sub =>
      webpush.sendNotification(sub.subscription, payload).catch(err => {
        // Remove invalid subscriptions
        if (err.statusCode === 410) {
          Subscription.findByIdAndDelete(sub._id);
        }
      })
    );
    await Promise.all(pushPromises);

    res.status(201).json(emergency);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── DELETE emergency ──────────────────────────────────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.id);
    if (!emergency) return res.status(404).json({ message: 'Not found' });
    if (emergency.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await emergency.deleteOne();
    res.json({ message: 'Deleted' });
  } catch { res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;