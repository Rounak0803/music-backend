const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');

const app = express();
// Use the port Render assigns, or default to 3000 for local Termux testing
const PORT = process.env.PORT || 3000;

// Allow your Flutter app to make requests to this backend
app.use(cors());

// Health check route so Render knows the server is alive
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

// Endpoint to get the direct audio stream URL
app.get('/api/stream', (req, res) => {
  const videoUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';

  if (!videoUrl) {
    return res.status(400).json({ error: "Missing 'url' query parameter" });
  }

  if (!isValidHttpUrl(videoUrl)) {
    return res.status(400).json({ error: "Invalid 'url' query parameter" });
  }

  // -f bestaudio: selects best audio-only stream
  // -g: prints the direct stream URL instead of downloading the file
  const yt = spawn('yt-dlp', ['--no-playlist', '-f', 'bestaudio', '-g', videoUrl]);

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
    sendOnce(504, { error: 'Timed out while fetching audio stream' });
  }, 25000);

  yt.stdout.on('data', (chunk) => {
    stdoutData += chunk.toString();
  });

  yt.stderr.on('data', (chunk) => {
    stderrData += chunk.toString();
  });

  yt.on('error', (err) => {
    console.error('Failed to start yt-dlp:', err.message);
    sendOnce(500, { error: 'Failed to start stream extractor' });
  });

  yt.on('close', (code) => {
    const streamUrl = stdoutData
      .split('\n')
      .map((line) => line.trim())
      .find((line) => line.startsWith('http'));

    if (code === 0 && streamUrl) {
      sendOnce(200, { streamUrl });
    } else {
      console.error('yt-dlp error:', stderrData || `Exited with code ${code}`);
      sendOnce(500, { error: 'Failed to fetch audio stream' });
    }
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
