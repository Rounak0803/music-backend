
const Song = require('../models/Song');
const User = require('../models/User');
const ListeningHistory = require('../models/ListeningHistory');

// GET PERSONALIZED RECOMMENDATIONS
const getRecommendations = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const recentHistory = await ListeningHistory.find({
      user: req.userId
    })
      .sort({ playedAt: -1 })
      .limit(20)
      .populate('song');

    const listenedGenres = recentHistory
      .filter(item => item.song)
      .map(item => item.song.genre);

    const preferredGenres = [
      ...new Set([
        ...user.preferredGenres,
        ...listenedGenres
      ])
    ];

    const recommendations = await Song.find({
      genre: { $in: preferredGenres },
      _id: {
        $nin: [
          ...user.favoriteSongs,
          ...recentHistory
            .filter(item => item.song)
            .map(item => item.song._id)
        ]
      }
    }).limit(20);

    res.status(200).json({
      count: recommendations.length,
      recommendations
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Unable to get recommendations'
    });
  }
};

module.exports = { getRecommendations };
