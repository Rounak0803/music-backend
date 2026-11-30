
const User = require('../models/User');
const Song = require('../models/Song');

// ADD FAVOURITE
const addFavorite = async (req, res) => {
  try {
    const { songId } = req.body;

    if (!songId) {
      return res.status(400).json({
        message: 'Please provide a song ID'
      });
    }

    const song = await Song.findById(songId);

    if (!song) {
      return res.status(404).json({
        message: 'Song not found'
      });
    }

    const user = await User.findById(req.userId);

    if (user.favoriteSongs.some(id => id.toString() === songId)) {
      return res.status(400).json({
        message: 'Song is already in favourites'
      });
    }

    user.favoriteSongs.push(songId);
    await user.save();

    res.status(200).json({
      message: 'Song added to favourites',
      favoriteSongs: user.favoriteSongs
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Unable to add favourite'
    });
  }
};

// REMOVE FAVOURITE
const removeFavorite = async (req, res) => {
  try {
    const { songId } = req.body;

    if (!songId) {
      return res.status(400).json({
        message: 'Please provide a song ID'
      });
    }

    const user = await User.findById(req.userId);

    user.favoriteSongs = user.favoriteSongs.filter(
      id => id.toString() !== songId
    );

    await user.save();

    res.status(200).json({
      message: 'Song removed from favourites',
      favoriteSongs: user.favoriteSongs
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Unable to remove favourite'
    });
  }
};

// GET FAVOURITES
const getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate('favoriteSongs');

    res.status(200).json({
      count: user.favoriteSongs.length,
      favoriteSongs: user.favoriteSongs
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Unable to fetch favourites'
    });
  }
};

module.exports = {
  addFavorite,
  removeFavorite,
  getFavorites
};
