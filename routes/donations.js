const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/auth');
const Donation = require('../models/Donation');
const User = require('../models/User');

// Donation Page
router.get('/', ensureAuthenticated, (req, res) => {
  res.render('donation', {
    user: req.session.user
  });
});

// Process Donation
router.post('/', ensureAuthenticated, async (req, res) => {
  const { temple, amount, message } = req.body;
  const userId = req.session.user.id;

  try {
    const newDonation = new Donation({
      user: userId,
      temple,
      amount,
      message
    });

    await newDonation.save();

    req.session.successMessage = 'Donation successful! Thank you for your contribution.';
    res.redirect('/donation-history');
  } catch (err) {
    console.error(err);
    res.render('donation', {
      errors: [{ msg: 'Server error. Please try again.' }],
      user: req.session.user,
      temple,
      amount,
      message
    });
  }
});

// Donation History Page
router.get('/history', ensureAuthenticated, async (req, res) => {
  try {
    const donations = await Donation.find({ user: req.session.user.id })
      .sort({ date: -1 }); // Sort by date descending (newest first)

    res.render('donation-history', {
      user: req.session.user,
      donations
    });
  } catch (err) {
    console.error(err);
    res.render('donation-history', {
      user: req.session.user,
      donations: [],
      errors: [{ msg: 'Error fetching donation history' }]
    });
  }
});

module.exports = router;