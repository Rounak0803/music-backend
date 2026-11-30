const mongoose = require('mongoose');

const songSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    artist: {
      type: String,
      required: true,
      trim: true
    },

    album: {
      type: String,
      default: ''
    },

    genre: {
      type: String,
      default: 'Unknown'
    },

    duration: {
      type: Number,
      required: true
    },

    artworkUrl: {
      type: String,
      default: ''
    },

    audioUrl: {
      type: String,
      required: true
    }
  },
  { timestamps: true }
);

const Song = mongoose.model('Song', songSchema);

module.exports = Song;