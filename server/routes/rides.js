const express = require('express');
const router = express.Router();
const Ride = require('../models/Ride');
const Vehicle = require('../models/Vehicle');
const { protect } = require('../middleware/auth');

// ── RIDES ─────────────────────────────────────────────────────

// GET all rides
router.get('/rides', protect, async (req, res) => {
  try {
    const { type, search } = req.query;
    const query = { isAvailable: true };
    if (type && type !== 'All') query.type = type;
    if (search) {
      query.$or = [
        { from: { $regex: search, $options: 'i' } },
        { to:   { $regex: search, $options: 'i' } },
      ];
    }
    const rides = await Ride.find(query)
      .populate('author', 'name rollNo hostel year profilePic')
      .sort({ createdAt: -1 });
    res.json(rides);
  } catch { res.status(500).json({ message: 'Server error' }); }
});

// POST ride
router.post('/rides', protect, async (req, res) => {
  try {
    const { type, from, to, date, time, seats, cost, phone, description } = req.body;
    const ride = await Ride.create({
      author: req.user._id,
      type, from, to, date, time,
      seats: Number(seats),
      cost:  Number(cost) || 0,
      phone, description,
    });
    await ride.populate('author', 'name rollNo hostel year profilePic');
    res.status(201).json(ride);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE ride
router.delete('/rides/:id', protect, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ message: 'Not found' });
    if (ride.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await ride.deleteOne();
    res.json({ message: 'Deleted' });
  } catch { res.status(500).json({ message: 'Server error' }); }
});

// ── VEHICLES ──────────────────────────────────────────────────

// GET all vehicles
router.get('/vehicles', protect, async (req, res) => {
  try {
    const { search } = req.query;
    const query = { isAvailable: true };
    if (search) {
      query.$or = [
        { type:    { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
      ];
    }
    const vehicles = await Vehicle.find(query)
      .populate('author', 'name rollNo hostel profilePic')
      .sort({ createdAt: -1 });
    res.json(vehicles);
  } catch { res.status(500).json({ message: 'Server error' }); }
});

// POST vehicle
router.post('/vehicles', protect, async (req, res) => {
  try {
    const { type, company, description, ratePerHour, petrolIncluded, phone } = req.body;
    const vehicle = await Vehicle.create({
      author: req.user._id,
      type, company, description,
      ratePerHour: Number(ratePerHour),
      petrolIncluded: petrolIncluded === 'true' || petrolIncluded === true,
      phone,
    });
    await vehicle.populate('author', 'name rollNo hostel profilePic');
    res.status(201).json(vehicle);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE vehicle
router.delete('/vehicles/:id', protect, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: 'Not found' });
    if (vehicle.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await vehicle.deleteOne();
    res.json({ message: 'Deleted' });
  } catch { res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;