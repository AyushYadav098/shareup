const express = require('express');
const router = express.Router();
const Listing = require('../models/Listing');
const { protect } = require('../middleware/auth');

// GET all listings by boardType and listingType
router.get('/', protect, async (req, res) => {
  try {
    const { boardType, listingType } = req.query;
    const query = {};
    if (boardType) query.boardType = boardType;
    if (listingType) query.listingType = listingType;
    const listings = await Listing.find(query)
      .populate('author', 'name rollNo hostel year profilePic')
      .sort({ createdAt: -1 });
    res.json(listings);
  } catch { res.status(500).json({ message: 'Server error' }); }
});

// CREATE listing
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, phone, cost, hasCost, boardType, listingType } = req.body;
    const listing = await Listing.create({
      author: req.user._id,
      title, description, phone,
      cost: hasCost ? Number(cost) || 0 : 0,
      hasCost,
      boardType,
      listingType,
    });
    await listing.populate('author', 'name rollNo hostel year profilePic');
    res.status(201).json(listing);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE listing
router.delete('/:id', protect, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Not found' });
    if (listing.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await listing.deleteOne();
    res.json({ message: 'Deleted' });
  } catch { res.status(500).json({ message: 'Server error' }); }
});

// ACCEPT a request (mark unavailable)
router.patch('/:id/accept', protect, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Not found' });
    listing.isAvailable = false;
    await listing.save();
    res.json(listing);
  } catch { res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;