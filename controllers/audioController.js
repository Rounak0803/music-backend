const { Readable } = require('stream');
const cloudinary = require('../config/cloudinary');
const Song = require('../models/Song');

const uploadAudio = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: 'Please select an audio file'
      });
    }

    const { songId } = req.body;

    if (!songId) {
      return res.status(400).json({
        message: 'Please provide a songId'
      });
    }

    const song = await Song.findById(songId);

    if (!song) {
      return res.status(404).json({
        message: 'Song not found'
      });
    }

    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'video',
          folder: 'music-app/audio',
          use_filename: true,
          unique_filename: true
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );

      Readable.from(req.file.buffer).pipe(uploadStream);
    });

    song.audioUrl = uploadResult.secure_url;
    await song.save();

    res.status(201).json({
      message: 'Audio uploaded and linked to song successfully',
      song: song
    });

  } catch (error) {
    console.error('Audio upload error:', error.message);

    res.status(500).json({
      message: 'Unable to upload audio'
    });
  }
};

module.exports = { uploadAudio };