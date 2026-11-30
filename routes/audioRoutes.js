
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { uploadAudio } = require('../controllers/audioController');

router.post(
  '/upload',
  authMiddleware,
  adminMiddleware,
  upload.single('audio'),
  uploadAudio
);

module.exports = router;
