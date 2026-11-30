require('dotenv').config();

const connectDB = require('./config/database');
const Song = require('./models/Song');

const addDemoSong = async () => {
  try {
    await connectDB();

    await Song.findOneAndUpdate(
  {
    title: 'Demo Song',
    artist: 'Demo Artist'
  },
  {
    $setOnInsert: {
      title: 'Demo Song',
      artist: 'Demo Artist',
      album: 'Demo Album',
      genre: 'Pop',
      duration: 180,
      artworkUrl: '',
      audioUrl: 'https://example.com/demo-audio.mp3'
    }
  },
  {
    upsert: true,
    new: true
  }
);

    console.log('Demo song added successfully!');
    process.exit(0);

  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

addDemoSong();