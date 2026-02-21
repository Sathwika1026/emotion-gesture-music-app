import { useState, useEffect, useRef } from 'react';
import { Smile, Library as LibraryIcon, Hand } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { musicAPI } from '../services/api';
import { getLanguageLabel } from '../utils/language';
import SongCard from '../components/SongCard';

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

export default function Library() {
  const { language, user } = useAuth();
  const recentKey = user?.id ? `${RECENT_STORAGE_KEY}:${user.id}` : RECENT_STORAGE_KEY;
  const [recommendations, setRecommendations] = useState([]);
  const [languageSongs, setLanguageSongs] = useState([]);
  const [emotionSongs, setEmotionSongs] = useState([]);
  const [gestureSongs, setGestureSongs] = useState([]);
  const [activeEmotion, setActiveEmotion] = useState(null);
  const [activeGesture, setActiveGesture] = useState(null);
  const emotionSectionRef = useRef(null);
  const gestureSectionRef = useRef(null);
  const emotionResultsRef = useRef(null);
  const gestureResultsRef = useRef(null);

  const emotions = ['happy', 'sad', 'angry', 'neutral', 'surprise', 'fear', 'disgust'];
  const gestures = ['thumbs_up', 'heart', 'open_palm', 'fist', 'victory'];

  useEffect(() => {
    const fetchLibrary = async () => {
      try {
        const languageLabel = getLanguageLabel(language);
        const [songsResponse, suggestionResponse] = await Promise.all([
          musicAPI.getSongs({ language: languageLabel }),
          musicAPI.getSuggestions({ language: languageLabel }),
        ]);

        const allSongs = songsResponse.data.songs || [];
        const newSongs = suggestionResponse.data.songs || [];
        const popularSongs = allSongs.slice(0, 3);
        const combined = [...newSongs, ...popularSongs].filter(
          (song, index, array) => array.findIndex((item) => item.id === song.id) === index
        );

        setLanguageSongs(allSongs);
        setRecommendations(combined.slice(0, 5));
      } catch (err) {
        console.error('Failed to load library:', err);
        setLanguageSongs([]);
        setRecommendations([]);
        setEmotionSongs([]);
        setGestureSongs([]);
        setActiveEmotion(null);
        setActiveGesture(null);
      }
    };

    fetchLibrary();
  }, [language]);

  const scrollToResults = (ref) => {
    if (!ref.current) {
      return;
    }

    requestAnimationFrame(() => {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const fetchEmotionSongs = async (emotion) => {
    if (activeEmotion === emotion) {
      setActiveEmotion(null);
      setEmotionSongs([]);
      scrollToResults(emotionSectionRef);
      return;
    }

    try {
      const languageLabel = getLanguageLabel(language);
      setActiveEmotion(emotion);
      const response = await musicAPI.getRecommendations({ emotion, language: languageLabel });
      const songs = response.data.songs || [];
      setEmotionSongs(songs.slice(0, 5));
      scrollToResults(emotionResultsRef);
    } catch (err) {
      console.error('Failed to load emotion songs:', err);
      setEmotionSongs([]);
    }
  };

  const fetchGestureSongs = async (gesture) => {
    if (activeGesture === gesture) {
      setActiveGesture(null);
      setGestureSongs([]);
      scrollToResults(gestureSectionRef);
      return;
    }

    try {
      const languageLabel = getLanguageLabel(language);
      setActiveGesture(gesture);
      const response = await musicAPI.getRecommendations({ gesture, language: languageLabel });
      const songs = response.data.songs || [];
      setGestureSongs(songs.slice(0, 5));
      scrollToResults(gestureResultsRef);
    } catch (err) {
      console.error('Failed to load gesture songs:', err);
      setGestureSongs([]);
    }
  };

  const formatLabel = (value) => value.replace(/_/g, ' ');

  const handlePlay = (song) => {
    const existing = readRecentSongs(recentKey);
    const filtered = existing.filter((item) => item.id !== song.id);
    const updated = [{ ...song }, ...filtered].slice(0, 5);
    localStorage.setItem(recentKey, JSON.stringify(updated));
  };

  return (
    <div className="pb-24 min-h-screen app-shell">
      <div className="p-4 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">My Library</h1>

        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Smile className="text-amber-500" />
            Latest Recommendations
          </h2>
          <p className="text-sm text-gray-600 mb-3">New releases plus most-played picks</p>
          {recommendations.length > 0 ? (
            <div className="space-y-3">
              {recommendations.map((song) => (
                <SongCard key={song.id} song={song} onPlay={handlePlay} />
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No recommendations available</p>
          )}
        </div>

        <div className="mb-8" ref={emotionSectionRef}>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Smile className="text-pink-500" />
            Browse by Emotion
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-4">
            {emotions.map((emotion) => (
              <button
                key={emotion}
                type="button"
                onClick={() => fetchEmotionSongs(emotion)}
                className={`app-panel aspect-square flex items-center justify-center text-[10px] sm:text-xs font-semibold uppercase tracking-[0.15em] transition ${
                  activeEmotion === emotion
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'text-gray-700'
                }`}
              >
                {emotion}
              </button>
            ))}
          </div>
          {activeEmotion ? (
            emotionSongs.length > 0 ? (
              <div ref={emotionResultsRef} className="space-y-3">
                {emotionSongs.map((song) => (
                  <SongCard key={song.id} song={song} onPlay={handlePlay} />
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No songs found for {activeEmotion}</p>
            )
          ) : (
            <p className="text-gray-500">Pick an emotion to see matching songs</p>
          )}
        </div>

        <div className="mb-8" ref={gestureSectionRef}>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Hand className="text-purple-600" />
            Browse by Gesture
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-4">
            {gestures.map((gesture) => (
              <button
                key={gesture}
                type="button"
                onClick={() => fetchGestureSongs(gesture)}
                className={`app-panel aspect-square flex items-center justify-center text-[10px] sm:text-xs font-semibold uppercase tracking-[0.15em] transition ${
                  activeGesture === gesture
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'text-gray-700'
                }`}
              >
                {formatLabel(gesture)}
              </button>
            ))}
          </div>
          {activeGesture ? (
            gestureSongs.length > 0 ? (
              <div ref={gestureResultsRef} className="space-y-3">
                {gestureSongs.map((song) => (
                  <SongCard key={song.id} song={song} onPlay={handlePlay} />
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No songs found for {formatLabel(activeGesture)}</p>
            )
          ) : (
            <p className="text-gray-500">Pick a gesture to see matching songs</p>
          )}
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <LibraryIcon className="text-purple-600" />
            All Songs in Your Language
          </h2>
          {languageSongs.length > 0 ? (
            <div className="space-y-3">
              {languageSongs.map((song) => (
                <SongCard key={song.id} song={song} onPlay={handlePlay} />
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No songs available for this language</p>
          )}
        </div>
      </div>
    </div>
  );
}
