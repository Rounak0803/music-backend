
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const User = require('../models/User');

const {
  requestOtp,
  verifyOtp
} = require('../controllers/authController');

// Request OTP
router.post('/request-otp', requestOtp);

// Verify OTP
router.post('/verify-otp', verifyOtp);

// Protected user profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-__v');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    return res.status(200).json({
      message: 'Profile fetched successfully',
      user
    });

  } catch (error) {
    console.error('Profile error:', error.message);

    return res.status(500).json({
      message: 'Unable to fetch profile'
    });
  }
});

// Export routes (keep this at the bottom)
module.exports = router;
