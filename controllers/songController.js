const Song = require('../models/Song');

// GET ALL SONGS
const getAllSongs = async (req, res) => {
  try {
    const songs = await Song.find();

    res.status(200).json({
      count: songs.length,
      songs
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Unable to fetch songs'
    });
  }
};

// SEARCH SONGS
const searchSongs = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.status(400).json({
        message: 'Please enter a song name or artist'
      });
    }

    const songs = await Song.find({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { artist: { $regex: q, $options: 'i' } }
      ]
    });

    res.status(200).json({
      count: songs.length,
      songs
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Unable to search songs'
    });
  }
};

// GET SINGLE SONG
const getSongById = async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);

    if (!song) {
      return res.status(404).json({
        message: 'Song not found'
      });
    }

    res.status(200).json({
      song
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Unable to fetch song'
    });
  }
};

// FILTER SONGS BY GENRE
const getSongsByGenre = async (req, res) => {
  try {
    const { genre } = req.query;

    if (!genre || !genre.trim()) {
      return res.status(400).json({
        message: 'Please provide a genre'
      });
    }

    const songs = await Song.find({
      genre: { $regex: `^${genre.trim()}$`, $options: 'i' }
    });

    res.status(200).json({
      count: songs.length,
      songs
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Unable to filter songs'
    });
  }
};


// BROWSE SONGS BY ARTIST
const getSongsByArtist = async (req, res) => {
  try {
    const { name } = req.query;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: 'Please provide an artist name'
      });
    }

    const songs = await Song.find({
      artist: { $regex: name.trim(), $options: 'i' }
    });

    res.status(200).json({
      count: songs.length,
      songs
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Unable to find artist songs'
    });
  }
};
// SORT SONGS
const sortSongs = async (req, res) => {
  try {
    const { order } = req.query;

    let sortOrder = -1;

    if (order === 'oldest') {
      sortOrder = 1;
    }

    const songs = await Song.find().sort({
      createdAt: sortOrder
    });

    res.status(200).json({
      count: songs.length,
      songs
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Unable to sort songs'
    });
  }
};

module.exports = {
  getAllSongs,
  searchSongs,
  getSongById,
  getSongsByGenre,
  getSongsByArtist,
  sortSongs
};