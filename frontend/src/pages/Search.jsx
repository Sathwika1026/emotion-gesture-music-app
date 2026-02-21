import { useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import SongCard from '../components/SongCard';
import { musicAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getLanguageLabel, getLanguageOptions } from '../utils/language';

const LANGUAGE_LABELS = Object.values(getLanguageOptions()).map((label) => label.toLowerCase());

const resolveLanguageQuery = (value) => {
  if (!value) {
    return '';
  }

  const label = getLanguageLabel(value);
  return LANGUAGE_LABELS.includes(label.toLowerCase()) ? label : '';
};

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchLabel, setSearchLabel] = useState('');
  const { language } = useAuth();

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    try {
      const languageFromQuery = resolveLanguageQuery(query);

      if (languageFromQuery) {
        const response = await musicAPI.getSongs({ language: languageFromQuery });
        setResults(response.data.songs || []);
        setSearchLabel(`Language: ${languageFromQuery}`);
        return;
      }

      const languageLabel = getLanguageLabel(language);
      const response = await musicAPI.search(query, { language: languageLabel });
      setResults(response.data.songs || []);
      setSearchLabel(`"${query}"`);
    } catch (err) {
      console.error('Search failed:', err);
      setResults([]);
      setSearchLabel(`"${query}"`);
    } finally {
      setHasSearched(true);
    }
  };

  return (
    <div className="pb-24 p-4 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Search Music</h1>

      <form onSubmit={handleSearch} className="mb-6">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by song title, artist, or emotion..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-purple-600"
          >
            <SearchIcon size={20} />
          </button>
        </div>
      </form>

      {hasSearched && (
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Results for {searchLabel || `"${query}"`}
          </h2>
          {results.length > 0 ? (
            <div className="space-y-3">
              {results.map((song) => (
                <SongCard key={song.id} song={song} />
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No results found</p>
          )}
        </div>
      )}

      {!hasSearched && (
        <div className="text-center py-12">
          <SearchIcon size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Start searching for songs, artists, or emotions</p>
        </div>
      )}
    </div>
  );
}
