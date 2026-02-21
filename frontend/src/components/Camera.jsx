import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Camera as CameraIcon, Sparkles, Waves } from 'lucide-react';
import { musicAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getLanguageLabel } from '../utils/language';
import SongCard from './SongCard';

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

export default function Camera({ autoStart = true }) {
  const videoRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(autoStart);
  const [detectedEmotion, setDetectedEmotion] = useState(null);
  const [detectedGesture, setDetectedGesture] = useState(null);
  const [error, setError] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [detectionMode, setDetectionMode] = useState('both');
  const { language, user } = useAuth();
  const recentKey = user?.id ? `${RECENT_STORAGE_KEY}:${user.id}` : RECENT_STORAGE_KEY;

  useEffect(() => {
    if (cameraActive) {
      startCamera();
    }
    return () => {
      stopCamera();
    };
  }, [cameraActive]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setError(null);
    } catch (err) {
      setError('Unable to access camera. Please check permissions.');
      console.error('Camera error:', err);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach((track) => track.stop());
    }
  };

  const detectFacialExpression = async () => {
    // TODO: Integrate facial expression ML model here
    // For now, using mock data for demonstration
    const emotions = ['happy', 'sad', 'angry', 'neutral'];
    const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
    setDetectedEmotion(randomEmotion);
    return randomEmotion;
  };

  const detectHandGesture = async () => {
    // TODO: Integrate hand gesture ML model here
    // For now, using mock data for demonstration
    const gestures = ['thumbs_up', 'heart', 'open_palm', 'fist', 'victory'];
    const randomGesture = gestures[Math.floor(Math.random() * gestures.length)];
    setDetectedGesture(randomGesture);
    return randomGesture;
  };

  const generateRecommendation = async () => {
    setIsLoading(true);
    setError(null);

    try {
      let emotion = null;
      let gesture = null;

      if (detectionMode === 'emotion') {
        emotion = await detectFacialExpression();
        setDetectedGesture(null);
      } else if (detectionMode === 'gesture') {
        gesture = await detectHandGesture();
        setDetectedEmotion(null);
      } else {
        emotion = await detectFacialExpression();
        gesture = await detectHandGesture();
      }

      const languageLabel = getLanguageLabel(language);
      const response = await musicAPI.getRecommendations({
        emotion,
        gesture,
        language: languageLabel,
      });

      const songs = response.data.songs || [];
      setRecommendations(songs);

      localStorage.setItem(
        'lastRecommendation',
        JSON.stringify({
          emotion,
          gesture,
          language: languageLabel,
          songs,
          timestamp: new Date().toISOString(),
        })
      );
    } catch (err) {
      console.error('Recommendation failed:', err);
      setRecommendations([]);
      setError('Failed to get recommendations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlay = (song) => {
    const existing = readRecentSongs(recentKey);
    const filtered = existing.filter((item) => item.id !== song.id);
    const updated = [{ ...song }, ...filtered].slice(0, 5);
    localStorage.setItem(recentKey, JSON.stringify(updated));
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="app-card overflow-hidden">
        <div className="app-hero p-4 sm:p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <CameraIcon size={22} />
                <span className="uppercase tracking-[0.25em] text-xs font-semibold">Camera Studio</span>
              </div>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold">
                Capture your mood, unlock the perfect track
              </h2>
              <p className="mt-1 text-xs sm:text-sm max-w-2xl opacity-90">
                Choose emotion, gesture, or both. We will curate songs only in your selected language.
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <Sparkles size={18} />
              <span className="text-xs font-semibold">Live Preview</span>
            </div>
          </div>
        </div>

        <div className="relative p-4 sm:p-6">
          <div className="space-y-6">
            {error && (
              <div className="bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded-2xl flex gap-2">
                <AlertCircle size={20} />
                <span>{error}</span>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <div className="app-panel p-3 flex flex-col md:aspect-[5/3] md:max-h-72">
                <div className="relative flex-1 rounded-3xl border border-slate-200 bg-slate-900 overflow-hidden shadow-xl">
                  <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700">
                    <Waves size={14} />
                    {cameraActive ? 'Camera Live' : 'Camera Ready'}
                  </div>
                  {(detectionMode === 'emotion' || detectionMode === 'both') && (
                    <div className="absolute left-1/2 top-[10%] h-[36%] w-[40%] -translate-x-1/2 rounded-3xl border-2 border-emerald-300/80 bg-emerald-300/10">
                      <span className="absolute -top-3 left-3 rounded-full bg-emerald-300/90 px-2 py-[1px] text-[10px] font-semibold text-emerald-950">
                        Face
                      </span>
                    </div>
                  )}
                  {(detectionMode === 'gesture' || detectionMode === 'both') && (
                    <div className="absolute left-1/2 bottom-[10%] h-[36%] w-[44%] -translate-x-1/2 rounded-3xl border-2 border-sky-300/80 bg-sky-300/10">
                      <span className="absolute -top-3 left-3 rounded-full bg-sky-300/90 px-2 py-[1px] text-[10px] font-semibold text-sky-950">
                        Hand
                      </span>
                    </div>
                  )}
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="app-panel p-3 flex flex-col md:aspect-[5/3] md:max-h-72">
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.25em] text-slate-500">
                  Detection mode & options
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { value: 'both', label: 'Both' },
                    { value: 'emotion', label: 'Emotion' },
                    { value: 'gesture', label: 'Gesture' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setDetectionMode(option.value)}
                      className={`rounded-2xl border px-3 py-2 text-xs font-semibold transition ${
                        detectionMode === option.value
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>

                <div className="mt-4">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.25em] text-slate-500">
                    Live results
                  </p>
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-3 py-2">
                      <span className="text-xs text-slate-500">Emotion</span>
                      <span className="text-xs font-semibold text-slate-800 capitalize">
                        {detectedEmotion || 'Waiting'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-3 py-2">
                      <span className="text-xs text-slate-500">Gesture</span>
                      <span className="text-xs font-semibold text-slate-800 capitalize">
                        {detectedGesture ? detectedGesture.replace('_', ' ') : 'Waiting'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="app-panel p-3 flex flex-col md:aspect-[5/3] md:max-h-72">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-100">Recommendations</h3>
                  <span className="text-[0.7rem] font-semibold uppercase tracking-[0.3em] text-slate-400">
                    {recommendations.length} Tracks
                  </span>
                </div>
                <div className="mt-3 flex-1 overflow-y-auto space-y-3 pr-2">
                  {recommendations.length > 0 ? (
                    recommendations.map((song) => <SongCard key={song.id} song={song} onPlay={handlePlay} />)
                  ) : (
                    <p className="text-sm text-slate-500">No recommendations yet</p>
                  )}
                </div>
              </div>

              <div className="app-panel p-3 flex flex-col md:aspect-[5/3] md:max-h-72">
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.25em] text-slate-500">Actions</p>
                <div className="mt-4 grid gap-3">
                  <button
                    onClick={() => setCameraActive(!cameraActive)}
                    className={`w-full py-3 rounded-2xl font-semibold transition flex items-center justify-center gap-2 ${
                      cameraActive ? 'app-btn-secondary' : 'app-btn-primary'
                    }`}
                  >
                    {cameraActive && (
                      <span className="relative inline-flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                      </span>
                    )}
                    {cameraActive ? 'Pause Camera' : 'Start Camera'}
                  </button>

                  <button
                    onClick={generateRecommendation}
                    disabled={!cameraActive}
                    className="w-full py-3 rounded-2xl font-semibold text-white transition app-btn-primary disabled:bg-slate-300"
                  >
                    {isLoading ? 'Detecting...' : 'Detect & Get Recommendations'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
