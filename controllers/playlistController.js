const Song = require('../models/Song');
const Playlist = require('../models/Playlist');

// CREATE PLAYLIST
const createPlaylist = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: 'Playlist name is required'
      });
    }

    const playlist = await Playlist.create({
      name: name.trim(),
      user: req.userId
    });

    res.status(201).json({
      message: 'Playlist created successfully',
      playlist
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Unable to create playlist'
    });
  }
};

// GET MY PLAYLISTS
const getMyPlaylists = async (req, res) => {
  try {
    const playlists = await Playlist.find({
      user: req.userId
    });

    res.status(200).json({
      playlists
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Unable to fetch playlists'
    });
  }
};

// RENAME PLAYLIST
const renamePlaylist = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: 'New playlist name is required'
      });
    }

    const playlist = await Playlist.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.userId
      },
      { name: name.trim() },
      { new: true }
    );

    if (!playlist) {
      return res.status(404).json({
        message: 'Playlist not found'
      });
    }

    res.status(200).json({
      message: 'Playlist renamed successfully',
      playlist
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Unable to rename playlist'
    });
  }
};
// DELETE PLAYLIST
const deletePlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });

    if (!playlist) {
      return res.status(404).json({
        message: 'Playlist not found'
      });
    }

    res.status(200).json({
      message: 'Playlist deleted successfully'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Unable to delete playlist'
    });
  }
};

// ADD SONG TO PLAYLIST
const addSongToPlaylist = async (req, res) => {
  try {
    const { songId } = req.body;

    if (!songId) {
      return res.status(400).json({
        message: 'Please provide a song ID'
      });
    }

    const playlist = await Playlist.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!playlist) {
      return res.status(404).json({
        message: 'Playlist not found'
      });
    }

    const song = await Song.findById(songId);

    if (!song) {
      return res.status(404).json({
        message: 'Song not found'
      });
    }

    const alreadyExists = playlist.songs.some(
      id => id.toString() === songId
    );

    if (alreadyExists) {
      return res.status(400).json({
        message: 'Song already exists in this playlist'
      });
    }

    playlist.songs.push(songId);

    await playlist.save();

    res.status(200).json({
      message: 'Song added to playlist successfully',
      playlist
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Unable to add song to playlist'
    });
  }
};


// REMOVE SONG FROM PLAYLIST
const removeSongFromPlaylist = async (req, res) => {
  try {
    const { songId } = req.body;

    if (!songId) {
      return res.status(400).json({
        message: 'Please provide a song ID'
      });
    }

    const playlist = await Playlist.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!playlist) {
      return res.status(404).json({
        message: 'Playlist not found'
      });
    }

    const songExists = playlist.songs.some(
      id => id.toString() === songId
    );

    if (!songExists) {
      return res.status(404).json({
        message: 'Song not found in this playlist'
      });
    }

    playlist.songs = playlist.songs.filter(
      id => id.toString() !== songId
    );

    await playlist.save();

    res.status(200).json({
      message: 'Song removed from playlist successfully',
      playlist
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Unable to remove song from playlist'
    });
  }
};

module.exports = {
  createPlaylist,
  getMyPlaylists,
  renamePlaylist,
  deletePlaylist,
  addSongToPlaylist,
  removeSongFromPlaylist
};
