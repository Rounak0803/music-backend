
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
  addFavorite,
  removeFavorite,
  getFavorites
} = require('../controllers/favoriteController');

// Get all favourite songs
router.get('/', authMiddleware, getFavorites);

// Add a favourite
router.post('/', authMiddleware, addFavorite);

// Remove a favourite
router.delete('/', authMiddleware, removeFavorite);

module.exports = router;
