import { Heart, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const DOWNLOAD_STORAGE_KEY = 'downloadedSongs';
const LIKE_STORAGE_KEY = 'likedSongs';

const getStoredIds = (storageKey) => {
  const stored = localStorage.getItem(storageKey);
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

const setStoredIds = (storageKey, ids) => {
  localStorage.setItem(storageKey, JSON.stringify(ids));
};

export default function SongCard({ song, onLike, onDownload, onPlay }) {
  const { user } = useAuth();
  const likedKey = user?.id ? `${LIKE_STORAGE_KEY}:${user.id}` : LIKE_STORAGE_KEY;
  const downloadedKey = user?.id ? `${DOWNLOAD_STORAGE_KEY}:${user.id}` : DOWNLOAD_STORAGE_KEY;
  const [liked, setLiked] = useState(() => getStoredIds(likedKey).includes(song.id));
  const [downloaded, setDownloaded] = useState(() => getStoredIds(downloadedKey).includes(song.id));
  const metaText = song.duration || song.language || '';
  const isLink = Boolean(song.url);
  const CardWrapper = isLink ? 'a' : 'div';
  const coverGradients = [
    'from-[#ff9ce9] via-[#ad56c4] to-[#ff9ce9]',
    'from-[#ad56c4] via-[#ff9ce9] to-[#ad56c4]',
    'from-[#ff9ce9] to-[#ad56c4]',
    'from-[#ad56c4] to-[#1a1224]',
  ];
  const gradientIndex = Math.abs(
    String(song.id)
      .split('')
      .reduce((sum, char) => sum + char.charCodeAt(0), 0)
  ) % coverGradients.length;

  useEffect(() => {
    setLiked(getStoredIds(likedKey).includes(song.id));
    setDownloaded(getStoredIds(downloadedKey).includes(song.id));
  }, [likedKey, downloadedKey, song.id]);

  const handleLike = (event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const nextLiked = !liked;
    setLiked(nextLiked);

    const updatedIds = nextLiked
      ? Array.from(new Set([...getStoredIds(likedKey), song.id]))
      : getStoredIds(likedKey).filter((id) => id !== song.id);

    setStoredIds(likedKey, updatedIds);
    if (onLike) onLike(song.id, nextLiked);
  };

  const handleDownload = (event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const nextDownloaded = !downloaded;
    setDownloaded(nextDownloaded);

    const updatedIds = nextDownloaded
      ? Array.from(new Set([...getStoredIds(downloadedKey), song.id]))
      : getStoredIds(downloadedKey).filter((id) => id !== song.id);

    setStoredIds(downloadedKey, updatedIds);
    if (onDownload) onDownload(song.id, nextDownloaded);
  };

  const handlePlay = () => {
    if (onPlay) {
      onPlay(song);
    }
  };

  return (
    <CardWrapper
      className={`bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition ${
        isLink ? 'cursor-pointer' : ''
      }`}
      href={isLink ? song.url : undefined}
      target={isLink ? '_blank' : undefined}
      rel={isLink ? 'noreferrer' : undefined}
      aria-label={isLink ? `Open ${song.title} on Spotify` : undefined}
      onClick={handlePlay}
    >
      <div className="flex gap-4">
        <div
          className={`w-16 h-16 rounded-lg flex-shrink-0 bg-gradient-to-br ${coverGradients[gradientIndex]} shadow-md`}
        />
        <div className="flex-1">
          <h3 className="font-semibold text-gray-800">{song.title}</h3>
          <p className="text-sm text-gray-600">{song.artist}</p>
          {metaText && <p className="text-xs text-gray-500 mt-1">{metaText}</p>}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleLike}
            className={`p-2 rounded-full transition ${
              liked ? 'bg-amber-100 text-amber-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={handleDownload}
            className={`p-2 rounded-full transition ${
              downloaded ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Download size={18} />
          </button>
        </div>
      </div>
    </CardWrapper>
  );
}
