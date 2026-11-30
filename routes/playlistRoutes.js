const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
  createPlaylist,
  getMyPlaylists,
  renamePlaylist,
  deletePlaylist,
  addSongToPlaylist,
  removeSongFromPlaylist
} = require('../controllers/playlistController');
// Create playlist
router.post('/', authMiddleware, createPlaylist);

// Get my playlists
router.get('/', authMiddleware, getMyPlaylists);

// Delete playlist
router.delete('/:id', authMiddleware, deletePlaylist);

// Rename playlist
router.put('/:id', authMiddleware, renamePlaylist);
// Add song to playlist
router.post('/:id/songs', authMiddleware, addSongToPlaylist);

// Remove song from playlist
router.delete('/:id/songs', authMiddleware, removeSongFromPlaylist);

module.exports = router;