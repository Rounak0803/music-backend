
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
  addLyrics,
  getLyrics
} = require('../controllers/lyricsController');

// Add or update lyrics (login required)
router.post('/', authMiddleware, addLyrics);

// Get lyrics for a song
router.get('/:songId', getLyrics);

module.exports = router;
