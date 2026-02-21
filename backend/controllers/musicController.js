import { loadSongs, normalizeTag } from '../utils/songData.js';
import Song from '../models/Song.js';
import User from '../models/User.js';

const LANGUAGE_ALIASES = {
  te: 'telugu',
  hi: 'hindi',
  en: 'english',
  ml: 'malayalam',
  kn: 'kannada',
  ta: 'tamil',
};

const normalizeLanguage = (value) => {
  const normalized = normalizeTag(value);
  return LANGUAGE_ALIASES[normalized] || normalized;
};

const getSongs = () => loadSongs();

const isMongoReady = () => Song?.db?.readyState === 1;

const filterSongs = (songs, { emotion, gesture, language }) => {
  const normalizedEmotion = normalizeTag(emotion);
  const normalizedGesture = normalizeTag(gesture);
  const normalizedLanguage = normalizeLanguage(language);

  return songs.filter((song) => {
    if (normalizedLanguage && normalizeTag(song.language) !== normalizedLanguage) {
      return false;
    }

    if (normalizedEmotion && !song.emotionTags.includes(normalizedEmotion)) {
      return false;
    }

    if (normalizedGesture && !song.gestureCompatibility.includes(normalizedGesture)) {
      return false;
    }

    return true;
  });
};

const pickRecommendations = (songs, { emotion, gesture, language }) => {
  const combined = filterSongs(songs, { emotion, gesture, language });
  if (combined.length > 0) {
    return { strategy: 'emotion_gesture', songs: combined };
  }

  if (emotion) {
    const byEmotion = filterSongs(songs, { emotion, language });
    if (byEmotion.length > 0) {
      return { strategy: 'emotion_only', songs: byEmotion };
    }
  }

  if (gesture) {
    const byGesture = filterSongs(songs, { gesture, language });
    if (byGesture.length > 0) {
      return { strategy: 'gesture_only', songs: byGesture };
    }
  }

  if (language) {
    const byLanguage = filterSongs(songs, { language });
    if (byLanguage.length > 0) {
      return { strategy: 'language_only', songs: byLanguage };
    }
  }

  return { strategy: 'fallback_all', songs };
};

// TODO: Connect to MongoDB for real song data
// GET /api/music/songs (all songs)
export const getAllSongs = async (req, res) => {
  try {
    const { language } = req.query;
    
    // Try to fetch from MongoDB first
    let songs = [];
    if (isMongoReady()) {
      songs = await Song.find(language ? { language } : {});
    }
    
    // If no songs in MongoDB, fallback to CSV data
    if (songs.length === 0) {
      const csvSongs = getSongs();
      songs = language ? filterSongs(csvSongs, { language }) : csvSongs;
    }

    res.json({
      success: true,
      songs,
    });
  } catch (error) {
    console.error('Get all songs error:', error);
    res.status(500).json({ error: error.message });
  }
};

// GET /api/music/recently-played
export const getRecentlyPlayed = (req, res) => {
  try {
    res.json({
      success: true,
      songs: [],
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/music/suggestions
export const getSuggestions = (req, res) => {
  try {
    const { language } = req.query;
    // TODO: Use ML model recommendations based on user's emotion & gesture history
    const songs = language ? filterSongs(getSongs(), { language }) : getSongs();
    res.json({
      success: true,
      songs: songs.slice(2, 5),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/music/recommendations?emotion=&gesture=&language=
export const getRecommendations = async (req, res) => {
  try {
    const { emotion, gesture, language } = req.query;

    if (!emotion && !gesture) {
      return res.status(400).json({
        success: false,
        error: 'At least one of emotion or gesture is required',
      });
    }

    // Build MongoDB query
    const mongoQuery = {};
    if (emotion) {
      mongoQuery.emotionTags = emotion;
    }
    if (gesture) {
      mongoQuery.gestureCompatibility = gesture;
    }
    if (language) {
      mongoQuery.language = language;
    }

    // Try MongoDB first
    let results = [];
    if (isMongoReady()) {
      results = await Song.find(mongoQuery).limit(5);
    }

    // Fallback to CSV if no results in MongoDB
    if (results.length === 0) {
      const csvSongs = getSongs();
      const { strategy, songs: csvResults } = pickRecommendations(csvSongs, {
        emotion,
        gesture,
        language,
      });
      
      results = csvResults.length > 5 ? csvResults.slice(0, 5) : csvResults;
      
      return res.json({
        success: true,
        strategy: 'csv_fallback',
        filters: {
          emotion: emotion || null,
          gesture: gesture || null,
          language: language || null,
        },
        songs: results,
      });
    }

    res.json({
      success: true,
      strategy: 'mongodb',
      filters: {
        emotion: emotion || null,
        gesture: gesture || null,
        language: language || null,
      },
      songs: results,
    });
  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({ error: error.message });
  }
};

// GET /api/music/search?q=query
export const searchSongs = async (req, res) => {
  try {
    const { q, language } = req.query;

    if (!q) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const query = q.toLowerCase();
    
    // Build MongoDB text search query
    const mongoQuery = {
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { artist: { $regex: query, $options: 'i' } },
        { language: { $regex: query, $options: 'i' } },
        { emotionTags: { $regex: query, $options: 'i' } },
        { gestureCompatibility: { $regex: query, $options: 'i' } },
        { genre: { $regex: query, $options: 'i' } },
      ],
    };

    if (language) {
      mongoQuery.language = language;
    }

    // Try MongoDB first
    let results = [];
    if (isMongoReady()) {
      results = await Song.find(mongoQuery).limit(20);
    }

    // Fallback to CSV if no MongoDB results
    if (results.length === 0) {
      const normalizedLanguage = normalizeLanguage(language);
      const csvResults = getSongs().filter((song) => {
        if (normalizedLanguage && normalizeTag(song.language) !== normalizedLanguage) {
          return false;
        }

        const inTitle = song.title.toLowerCase().includes(query);
        const inArtist = song.artist.toLowerCase().includes(query);
        const inLanguage = song.language?.toLowerCase().includes(query);
        const inEmotion = song.emotionTags.some((tag) => tag.includes(query));
        const inGesture = song.gestureCompatibility.some((tag) => tag.includes(query));

        return inTitle || inArtist || inLanguage || inEmotion || inGesture;
      });

      return res.json({
        success: true,
        query: q,
        source: 'csv',
        songs: csvResults,
      });
    }

    res.json({
      success: true,
      query: q,
      source: 'mongodb',
      songs: results,
    });
  } catch (error) {
    console.error('Search songs error:', error);
    res.status(500).json({ error: error.message });
  }
};

// GET /api/music/liked
export const getLikedSongs = (req, res) => {
  try {
    const { language } = req.query;
    // TODO: Fetch from user's liked songs in MongoDB
    // query: User.findById(userId).populate('likedSongs')
    const songs = language ? filterSongs(getSongs(), { language }) : getSongs();
    res.json({
      success: true,
      songs: songs.slice(0, 2),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/music/downloaded
export const getDownloadedSongs = (req, res) => {
  try {
    const { language } = req.query;
    // TODO: Fetch from user's downloaded songs in MongoDB
    const songs = language ? filterSongs(getSongs(), { language }) : getSongs();
    res.json({
      success: true,
      songs: songs.slice(1, 4),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/music/:id/like
export const likeSong = (req, res) => {
  try {
    const { id } = req.params;

    // TODO: Save to user's liked songs in MongoDB
    // User.findByIdAndUpdate(userId, { $push: { likedSongs: id } })

    res.json({
      success: true,
      message: 'Song liked successfully',
      songId: id,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/music/:id/download
export const downloadSong = (req, res) => {
  try {
    const { id } = req.params;

    // TODO: Save to user's downloaded songs in MongoDB
    // TODO: Implement actual file download logic

    res.json({
      success: true,
      message: 'Song queued for download',
      songId: id,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
