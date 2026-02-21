import express from 'express';
import {
  recordEmotion,
  getEmotionHistory,
  recordGesture,
  getGestureHistory,
  getEmotionGestureRecommendation,
} from '../controllers/emotionController.js';

const router = express.Router();

// POST /api/emotion/record
router.post('/record', recordEmotion);

// GET /api/emotion/history
router.get('/history', getEmotionHistory);

// POST /api/gesture/record
router.post('/gesture/record', recordGesture);

// GET /api/gesture/history
router.get('/gesture/history', getGestureHistory);

// POST /api/emotion/recommend
router.post('/recommend', getEmotionGestureRecommendation);

export default router;
