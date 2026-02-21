import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getLanguageLabel } from '../utils/language';
import { musicAPI } from '../services/api';
import SongCard from '../components/SongCard';
import { Heart, Download, LogOut, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Account() {
  const { user, logout, language } = useAuth();
  const navigate = useNavigate();
  const [likedSongs, setLikedSongs] = useState([]);
  const [downloadedSongs, setDownloadedSongs] = useState([]);
  const recentKey = user?.id ? `recentlyPlayedSongs:${user.id}` : 'recentlyPlayedSongs';

  const getUserStorageKey = (key) => (user?.id ? `${key}:${user.id}` : key);

  const readStoredIds = (key) => {
    const stored = localStorage.getItem(key);
    if (!stored) {
      return [];
    }

    try {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  };

  const getLanguageName = () => (language ? getLanguageLabel(language) : 'Not set');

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

  useEffect(() => {
    const fetchLibrary = async () => {
      if (!user) {
        setLikedSongs([]);
        setDownloadedSongs([]);
        return;
      }

      try {
        const songsResponse = await musicAPI.getSongs();
        const allSongs = songsResponse.data.songs || [];

        const downloadedIds = readStoredIds(getUserStorageKey('downloadedSongs'));
        const likedIds = readStoredIds(getUserStorageKey('likedSongs'));

        setLikedSongs(allSongs.filter((song) => likedIds.includes(song.id)));
        setDownloadedSongs(allSongs.filter((song) => downloadedIds.includes(song.id)));
      } catch (err) {
        console.error('Failed to load library songs:', err);
        setLikedSongs([]);
        setDownloadedSongs([]);
      }
    };

    fetchLibrary();
  }, [user, language]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleOpenSettings = () => {
    navigate('/settings');
  };

  const handlePlay = (song) => {
    const existing = readRecentSongs(recentKey);
    const filtered = existing.filter((item) => item.id !== song.id);
    const updated = [{ ...song }, ...filtered].slice(0, 5);
    localStorage.setItem(recentKey, JSON.stringify(updated));
  };

  return (
    <div className="pb-24 min-h-screen app-shell">
      {/* Header */}
      <div className="app-header">
        <div className="p-4 max-w-4xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">Profile</h1>
          <button
            type="button"
            onClick={handleOpenSettings}
            className="p-2 rounded-full hover:bg-gray-100 transition"
            aria-label="Toggle settings"
          >
            <Settings size={24} className="text-gray-700" />
          </button>
        </div>
      </div>

      <div className="p-4 max-w-4xl mx-auto">
      {user ? (
        <>

          {/* User Profile */}
          <div className="app-hero rounded-3xl p-6 text-white mb-6 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-2xl font-bold text-purple-700">
                {user.username?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-bold">{user.username}</h2>
                <p className="text-sm opacity-90 mt-1">Language: {getLanguageName()}</p>
              </div>
            </div>
          </div>

          {/* Liked Songs */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Heart className="text-amber-500" size={28} />
              Liked Songs ({likedSongs.length})
            </h2>
            <div className="space-y-3">
              {likedSongs.length > 0 ? (
                likedSongs.map((song) => <SongCard key={song.id} song={song} onPlay={handlePlay} />)
              ) : (
                <p className="text-gray-500">No liked songs yet</p>
              )}
            </div>
          </div>

          {/* Downloaded Songs */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Download className="text-purple-600" size={28} />
              Downloaded Songs ({downloadedSongs.length})
            </h2>
            <div className="space-y-3">
              {downloadedSongs.length > 0 ? (
                downloadedSongs.map((song) => <SongCard key={song.id} song={song} onPlay={handlePlay} />)
              ) : (
                <p className="text-gray-500">No downloaded songs yet</p>
              )}
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 rounded-2xl transition flex items-center justify-center gap-2"
          >
            <LogOut size={20} />
            Logout
          </button>
        </>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">Please login to view your account</p>
          <a href="/login" className="text-purple-600 hover:text-purple-700 font-semibold">
            Go to Login
          </a>
        </div>
      )}
      </div>
    </div>
  );
}
