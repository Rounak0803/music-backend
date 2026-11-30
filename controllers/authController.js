
const crypto = require('crypto');
const Otp = require('../models/Otp');
const sendOtpEmail = require('../services/emailService');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// REQUEST OTP
const requestOtp = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        message: 'Email is required'
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    const otpHash = crypto
      .createHmac('sha256', process.env.OTP_SECRET)
      .update(otp)
      .digest('hex');

    await Otp.findOneAndUpdate(
      { email },
      {
        otpHash,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        attempts: 0
      },
      { upsert: true, new: true }
    );

    await sendOtpEmail(email, otp);

    return res.status(200).json({
      message: 'OTP sent successfully'
    });

  } catch (error) {
    console.error('OTP request error:', error.message);

    return res.status(500).json({
      message: 'Unable to send OTP. Please try again.'
    });
  }
};

// VERIFY OTP
const verifyOtp = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const otp = req.body.otp?.trim();

    if (!email || !otp) {
      return res.status(400).json({
        message: 'Email and OTP are required'
      });
    }

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        message: 'Please enter a valid 6-digit OTP'
      });
    }

    const otpRecord = await Otp.findOne({ email });

    if (!otpRecord || otpRecord.expiresAt <= new Date()) {
      return res.status(400).json({
        message: 'OTP is invalid or expired'
      });
    }

    if (otpRecord.attempts >= 5) {
      await Otp.deleteOne({ email });

      return res.status(429).json({
        message: 'Too many attempts. Request a new OTP.'
      });
    }

    const submittedHash = crypto
      .createHmac('sha256', process.env.OTP_SECRET)
      .update(otp)
      .digest('hex');

    const isValid = crypto.timingSafeEqual(
      Buffer.from(submittedHash, 'hex'),
      Buffer.from(otpRecord.otpHash, 'hex')
    );

    if (!isValid) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      return res.status(400).json({
        message: 'Incorrect OTP'
      });
    }

    await Otp.deleteOne({ email });

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({ email });
    }

   const token = jwt.sign(
  { userId: user._id },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);

return res.status(200).json({
  message: 'Login successful',
  token,
  user
});

  } catch (error) {
    console.error('OTP verification error:', error.message);

    return res.status(500).json({
      message: 'Unable to verify OTP'
    });
  }
};

// EXPORT BOTH FUNCTIONS
module.exports = { requestOtp, verifyOtp };
