const Lyrics = require('../models/Lyrics');
const Song = require('../models/Song');

// ADD OR UPDATE LYRICS
const addLyrics = async (req, res) => {
  try {
    const { songId, lyrics, language } = req.body;

    if (!songId || !lyrics) {
      return res.status(400).json({
        message: 'Song ID and lyrics are required'
      });
    }

    const song = await Song.findById(songId);

    if (!song) {
      return res.status(404).json({
        message: 'Song not found'
      });
    }

    const result = await Lyrics.findOneAndUpdate(
      { song: songId },
      {
        lyrics,
        language: language || 'English'
      },
      {
        upsert: true,
        new: true,
        runValidators: true
      }
    );

    res.status(200).json({
      message: 'Lyrics saved successfully',
      result
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Unable to save lyrics'
    });
  }
};

// GET LYRICS
const getLyrics = async (req, res) => {
  try {
    const lyrics = await Lyrics.findOne({
      song: req.params.songId
    });

    if (!lyrics) {
      return res.status(404).json({
        message: 'Lyrics not found'
      });
    }

    res.status(200).json({ lyrics });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Unable to fetch lyrics'
    });
  }
};

module.exports = {
  addLyrics,
  getLyrics
};