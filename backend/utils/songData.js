import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parse } from 'csv-parse/sync';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SONGS_CSV_PATH = path.resolve(__dirname, '..', 'data', 'songs.csv');

let cachedSongs = null;
let cachedMtimeMs = null;

export const normalizeTag = (value) => {
  if (!value) {
    return '';
  }

  return value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
};

const splitTags = (value) => {
  if (!value) {
    return [];
  }

  return value
    .toString()
    .split(/[,|]/)
    .map((entry) => normalizeTag(entry))
    .filter(Boolean);
};

const mapRowToSong = (row, index) => {
  const title = row.song_name || row.title || '';
  const artist = row.artist || '';
  const language = row.language || '';
  const emotionTags = splitTags(row.emotion);
  const gestureCompatibility = splitTags(row.gesture);
  const url = row.spotify_url || row.url || '';

  return {
    id: row.id || row.song_id || String(index + 1),
    title,
    artist,
    language,
    emotionTags,
    gestureCompatibility,
    url,
  };
};

export const loadSongs = () => {
  try {
    const stats = fs.statSync(SONGS_CSV_PATH);
    const mtimeMs = stats.mtimeMs;

    if (!cachedSongs || cachedMtimeMs !== mtimeMs) {
      const csvContent = fs.readFileSync(SONGS_CSV_PATH, 'utf8');
      const records = parse(csvContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });

      cachedSongs = records.map(mapRowToSong);
      cachedMtimeMs = mtimeMs;
    }

    return cachedSongs;
  } catch (error) {
    console.error('Failed to load songs CSV:', error.message);
    return [];
  }
};
