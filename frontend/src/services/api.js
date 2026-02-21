import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// Music endpoints
export const musicAPI = {
  getSongs: (params) => api.get('/music/songs', { params }),
  getRecentlyPlayed: (params) => api.get('/music/recently-played', { params }),
  getSuggestions: (params) => api.get('/music/suggestions', { params }),
  getRecommendations: (params) => api.get('/music/recommendations', { params }),
  search: (query, params) => api.get('/music/search', { params: { q: query, ...params } }),
  getLiked: (params) => api.get('/music/liked', { params }),
  getDownloaded: (params) => api.get('/music/downloaded', { params }),
  likeSong: (songId) => api.post(`/music/${songId}/like`),
  downloadSong: (songId) => api.post(`/music/${songId}/download`),
};

// Emotion endpoints
export const emotionAPI = {
  recordEmotion: (data) => api.post('/emotion/record', data),
  getHistory: () => api.get('/emotion/history'),
};

// Gesture endpoints
export const gestureAPI = {
  recordGesture: (data) => api.post('/gesture/record', data),
  getHistory: () => api.get('/gesture/history'),
};

export default api;
