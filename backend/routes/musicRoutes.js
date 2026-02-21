import express from 'express';
import {
  getAllSongs,
  getRecentlyPlayed,
  getSuggestions,
  getRecommendations,
  searchSongs,
  getLikedSongs,
  getDownloadedSongs,
  likeSong,
  downloadSong,
} from '../controllers/musicController.js';

const router = express.Router();

// GET /api/music/songs
router.get('/songs', getAllSongs);

// GET /api/music/recently-played
router.get('/recently-played', getRecentlyPlayed);

// GET /api/music/suggestions
router.get('/suggestions', getSuggestions);

// GET /api/music/recommendations
router.get('/recommendations', getRecommendations);

// GET /api/music/search
router.get('/search', searchSongs);

// GET /api/music/liked
router.get('/liked', getLikedSongs);

// GET /api/music/downloaded
router.get('/downloaded', getDownloadedSongs);

// POST /api/music/:id/like
router.post('/:id/like', likeSong);

// POST /api/music/:id/download
router.post('/:id/download', downloadSong);

export default router;
