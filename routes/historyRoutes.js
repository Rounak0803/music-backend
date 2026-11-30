
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
  recordListening,
  getListeningHistory,
  clearListeningHistory
} = require('../controllers/historyController');

// Get listening history
router.get('/', authMiddleware, getListeningHistory);

// Record a played song
router.post('/', authMiddleware, recordListening);

// Clear listening history
router.delete('/', authMiddleware, clearListeningHistory);

module.exports = router;
