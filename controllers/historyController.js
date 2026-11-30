
const ListeningHistory = require('../models/ListeningHistory');
const Song = require('../models/Song');

// RECORD PLAYED SONG
const recordListening = async (req, res) => {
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

    await ListeningHistory.create({
      user: req.userId,
      song: songId
    });

    res.status(201).json({
      message: 'Listening history recorded successfully'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Unable to record listening history'
    });
  }
};

// GET LISTENING HISTORY
const getListeningHistory = async (req, res) => {
  try {
    const history = await ListeningHistory.find({
      user: req.userId
    })
      .populate('song')
      .sort({ playedAt: -1 });

    res.status(200).json({
      count: history.length,
      history
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Unable to fetch listening history'
    });
  }
};

// CLEAR LISTENING HISTORY
const clearListeningHistory = async (req, res) => {
  try {
    await ListeningHistory.deleteMany({
      user: req.userId
    });

    res.status(200).json({
      message: 'Listening history cleared successfully'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Unable to clear listening history'
    });
  }
};

module.exports = {
  recordListening,
  getListeningHistory,
  clearListeningHistory
};
