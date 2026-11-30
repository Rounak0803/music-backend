const multer = require('multer');

const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,

  limits: {
    fileSize: 50 * 1024 * 1024
  },

  fileFilter: (req, file, callback) => {
    if (file.mimetype.startsWith('audio/')) {
      callback(null, true);
    } else {
      callback(new Error('Only audio files are allowed'));
    }
  }
});

module.exports = upload;