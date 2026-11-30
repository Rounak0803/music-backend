const mongoose = require('mongoose');

const lyricsSchema = new mongoose.Schema(
  {
    song: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Song',
      required: true,
      unique: true
    },

    lyrics: {
      type: String,
      required: true
    },

    language: {
      type: String,
      default: 'English'
    }
  },
  { timestamps: true }
);

const Lyrics = mongoose.model('Lyrics', lyricsSchema);

module.exports = Lyrics;