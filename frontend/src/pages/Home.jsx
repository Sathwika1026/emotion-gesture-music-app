import { useState, useEffect } from 'react';
import { TrendingUp, Clock, X, Camera as CameraIcon } from 'lucide-react';
import SongCard from '../components/SongCard';
import Camera from '../components/Camera';
import { musicAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getLanguageLabel } from '../utils/language';

const RECENT_STORAGE_KEY = 'recentlyPlayedSongs';

const readRecentSongs = (storageKey) => {
  const stored = localStorage.getItem(storageKey);
  if (!stored) {
    return [];
  }

  try {
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const seen = new Set();
    const deduped = parsed.filter((song) => {
      if (!song?.id || seen.has(song.id)) {
        return false;
      }
      seen.add(song.id);
      return true;
    });

    if (deduped.length !== parsed.length) {
      localStorage.setItem(storageKey, JSON.stringify(deduped));
    }

    return deduped.slice(0, 5);
  } catch (error) {
    return [];
  }
};

export default function Home() {
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [newSongs, setNewSongs] = useState([]);
  const [showCamera, setShowCamera] = useState(false);
  const { language, user } = useAuth();
  const recentKey = user?.id ? `${RECENT_STORAGE_KEY}:${user.id}` : RECENT_STORAGE_KEY;

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        const languageLabel = getLanguageLabel(language);
        const recent = readRecentSongs(recentKey).filter(
          (song) => !languageLabel || song.language === languageLabel
        );
        const suggestionResponse = await musicAPI.getSuggestions({ language: languageLabel });

        setRecentlyPlayed(recent);
        setNewSongs(suggestionResponse.data.songs || []);
      } catch (err) {
        console.error('Failed to load home songs:', err);
        setRecentlyPlayed([]);
        setNewSongs([]);
      }
    };

    fetchSongs();
  }, [language, recentKey]);

  const handlePlay = (song) => {
    const existing = readRecentSongs(recentKey);
    const filtered = existing.filter((item) => item.id !== song.id);
    const updated = [{ ...song }, ...filtered].slice(0, 5);
    localStorage.setItem(recentKey, JSON.stringify(updated));
    const languageLabel = getLanguageLabel(language);
    setRecentlyPlayed(updated.filter((item) => !languageLabel || item.language === languageLabel));
  };

  return (
    <div className="pb-24 min-h-screen app-shell">
      {/* Header */}
      <div className="app-header sticky top-0 z-40">
        <div className="p-4 max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold">Discover</h1>
        </div>
      </div>

      <div className="p-4 max-w-4xl mx-auto">
        {/* Prominent Camera Section */}
        <div
          className="app-hero rounded-3xl p-8 mb-6 cursor-pointer hover:shadow-2xl transition-all transform hover:scale-[1.02] shadow-lg"
          onClick={() => setShowCamera(!showCamera)}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] app-tag inline-flex px-3 py-1 rounded-full">Studio</p>
              <h2 className="text-3xl font-bold mt-3 mb-2 flex items-center gap-2">
                <CameraIcon size={32} className="animate-pulse" />
                Camera Mode
              </h2>
              <p className="text-sm opacity-95 mb-1">Detect emotion and gestures for perfect matches</p>
              <p className="text-xs opacity-80">Tap to open the camera experience</p>
            </div>
            <CameraIcon size={68} className="opacity-30" />
          </div>
        </div>

        {/* Camera Modal */}
        {showCamera && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm overflow-y-auto z-50">
            <div className="min-h-screen w-full flex items-start sm:items-center justify-center p-0 sm:p-8">
              <div className="app-card w-full min-h-screen sm:min-h-0 sm:max-w-6xl relative">
                <button
                  onClick={() => setShowCamera(false)}
                  className="absolute top-4 right-4 bg-slate-900 text-white hover:bg-slate-800 rounded-full p-2 z-10 transition"
                >
                  <X size={20} />
                </button>
                <div className="p-4 sm:p-8 pb-24 sm:pb-8">
                  <Camera />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* New Songs Section */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="text-purple-600" size={28} />
            <h2 className="text-2xl font-bold">New Songs</h2>
          </div>
          <div className="space-y-3">
            {newSongs.length > 0 ? (
              newSongs.map((song) => (
                <SongCard key={song.id} song={song} onPlay={handlePlay} />
              ))
            ) : (
              <p className="text-gray-500">No new songs available</p>
            )}
          </div>
        </div>

        {/* Recently Played */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="text-amber-500" size={28} />
            <h2 className="text-2xl font-bold">Recently Played</h2>
          </div>
          <div className="space-y-3">
            {recentlyPlayed.length > 0 ? (
              recentlyPlayed.slice(0, 5).map((song) => (
                <SongCard key={song.id} song={song} onPlay={handlePlay} />
              ))
            ) : (
              <p className="text-gray-500">No recently played songs yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
