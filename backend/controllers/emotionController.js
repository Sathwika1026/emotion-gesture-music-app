import FacialExpression from '../models/FacialExpression.js';
import HandGesture from '../models/HandGesture.js';
import Song from '../models/Song.js';

// POST /api/emotion/record
export const recordEmotion = async (req, res) => {
  try {
    const { userId, emotion, confidence, imageData } = req.body;

    if (!userId || !emotion) {
      return res.status(400).json({ error: 'userId and emotion are required' });
    }

    // Create emotion record in MongoDB
    const emotionRecord = new FacialExpression({
      userId,
      emotion,
      confidence: confidence || 0.8,
      imageSnapshot: imageData ? imageData.substring(0, 50) + '...' : null,
    });

    await emotionRecord.save();

    // Find recommended songs matching this emotion
    const recommendedSongs = await Song.find({ emotionTags: emotion }).limit(5);

    res.json({
      success: true,
      message: 'Emotion recorded successfully',
      emotion: emotionRecord,
      recommendedSongs,
    });
  } catch (error) {
    console.error('Record emotion error:', error);
    res.status(500).json({ error: error.message });
  }
};

// GET /api/emotion/history
export const getEmotionHistory = async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    // Fetch emotion history from MongoDB
    const history = await FacialExpression.find({ userId })
      .sort({ timestamp: -1 })
      .limit(50)
      .populate('recommendedSongs');

    res.json({
      success: true,
      history,
    });
  } catch (error) {
    console.error('Get emotion history error:', error);
    res.status(500).json({ error: error.message });
  }
};

// POST /api/gesture/record
export const recordGesture = async (req, res) => {
  try {
    const { userId, gesture, confidence, imageData } = req.body;

    if (!userId || !gesture) {
      return res.status(400).json({ error: 'userId and gesture are required' });
    }

    // Create gesture record in MongoDB
    const gestureRecord = new HandGesture({
      userId,
      gesture,
      confidence: confidence || 0.8,
      imageSnapshot: imageData ? imageData.substring(0, 50) + '...' : null,
    });

    await gestureRecord.save();

    // Find songs compatible with this gesture
    const recommendedSongs = await Song.find({ gestureCompatibility: gesture }).limit(5);

    res.json({
      success: true,
      message: 'Gesture recorded successfully',
      gesture: gestureRecord,
      recommendedSongs,
    });
  } catch (error) {
    console.error('Record gesture error:', error);
    res.status(500).json({ error: error.message });
  }
};

// GET /api/gesture/history
export const getGestureHistory = async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    // Fetch gesture history from MongoDB
    const history = await HandGesture.find({ userId })
      .sort({ timestamp: -1 })
      .limit(50);

    res.json({
      success: true,
      history,
    });
  } catch (error) {
    console.error('Get gesture history error:', error);
    res.status(500).json({ error: error.message });
  }
};

// POST /api/emotion-gesture/recommend
export const getEmotionGestureRecommendation = async (req, res) => {
  try {
    const { userId, emotion, gesture } = req.body;

    if (!userId) {
      return res.status(400).json({
        error: 'userId is required',
      });
    }

    let query = {};

    // Build MongoDB query based on emotion and gesture
    if (emotion) {
      query.emotionTags = emotion;
    }
    if (gesture) {
      query.gestureCompatibility = gesture;
    }

    // Find songs matching criteria
    const songs = await Song.find(query).limit(10);

    const recommendations = {
      emotion: emotion || 'na',
      gesture: gesture || 'na',
      matchScore: songs.length > 0 ? 0.85 : 0.0,
      songs,
      strategy: emotion && gesture ? 'emotion_gesture' : emotion ? 'emotion_only' : gesture ? 'gesture_only' : 'fallback',
    };

    res.json({
      success: true,
      recommendations,
    });
  } catch (error) {
    console.error('Get recommendation error:', error);
    res.status(500).json({ error: error.message });
  }
};
