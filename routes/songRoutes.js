
const express = require('express');
const router = express.Router();

const {
  getAllSongs,
  searchSongs,
  getSongById,
  getSongsByGenre,
  getSongsByArtist,
  sortSongs
} = require('../controllers/songController');

// Get all songs
router.get('/', getAllSongs);

// Search songs
router.get('/search', searchSongs);

// Filter by genre
router.get('/genre', getSongsByGenre);

// Browse by artist
router.get('/artist', getSongsByArtist);

// Sort songs
router.get('/sort', sortSongs);

// Get single song
router.get('/:id', getSongById);

module.exports = router;
