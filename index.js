
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');
const connectDB = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const authRoutes = require('./routes/authRoutes');
const playlistRoutes = require('./routes/playlistRoutes');
const songRoutes = require('./routes/songRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');
const historyRoutes = require('./routes/historyRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const lyricsRoutes = require('./routes/lyricsRoutes');
const audioRoutes = require('./routes/audioRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/playlists', playlistRoutes);
app.use('/api/songs', songRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/audio', audioRoutes);
app.use('/api/lyrics', lyricsRoutes);
app.use('/api/recommendations', recommendationRoutes);

app.get('/', (req, res) => {
  res.send('Music App Backend is Running!');
});

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

app.get('/api/stream', (req, res) => {
  const videoUrl = typeof req.query.url === 'string'
    ? req.query.url.trim()
    : '';

  if (!videoUrl) {
    return res.status(400).json({
      error: "Missing 'url' query parameter"
    });
  }

  if (!isValidHttpUrl(videoUrl)) {
    return res.status(400).json({
      error: "Invalid 'url' query parameter"
    });
  }

  const yt = spawn('yt-dlp', [
    '--no-playlist',
    '-f',
    'bestaudio',
    '-g',
    videoUrl
  ]);

  let stdoutData = '';
  let stderrData = '';
  let responded = false;

  const sendOnce = (statusCode, payload) => {
    if (responded) return;
    responded = true;
    clearTimeout(timeoutId);
    res.status(statusCode).json(payload);
  };

  const timeoutId = setTimeout(() => {
    yt.kill('SIGKILL');
    sendOnce(504, {
      error: 'Timed out while fetching audio stream'
    });
  }, 25000);

  yt.stdout.on('data', chunk => {
    stdoutData += chunk.toString();
  });

  yt.stderr.on('data', chunk => {
    stderrData += chunk.toString();
  });

  yt.on('error', err => {
    console.error('Failed to start yt-dlp:', err.message);
    sendOnce(500, {
      error: 'Failed to start stream extractor'
    });
  });

  yt.on('close', code => {
    const streamUrl = stdoutData
      .split('\n')
      .map(line => line.trim())
      .find(line => line.startsWith('http'));

    if (code === 0 && streamUrl) {
      sendOnce(200, { streamUrl });
    } else {
      console.error('yt-dlp error:', stderrData || `Exited with code ${code}`);
      sendOnce(500, {
        error: 'Failed to fetch audio stream'
      });
    }
  });
});

const startServer = async () => {
  await connectDB();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
