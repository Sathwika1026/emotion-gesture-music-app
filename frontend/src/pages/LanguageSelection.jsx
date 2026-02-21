import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Globe, Check } from 'lucide-react';

export default function LanguageSelection() {
  const navigate = useNavigate();
  const { setLanguage } = useAuth();
  const [selectedLanguage, setSelectedLanguage] = useState('');

  const languages = [
    { code: 'te', name: 'తెలుగు', nameEn: 'Telugu', color: 'from-purple-500 to-pink-500' },
    { code: 'hi', name: 'हिन्दी', nameEn: 'Hindi', color: 'from-purple-500 to-pink-500' },
    { code: 'en', name: 'English', nameEn: 'English', color: 'from-purple-500 to-pink-500' },
    { code: 'ml', name: 'മലയാളം', nameEn: 'Malayalam', color: 'from-purple-500 to-pink-500' },
    { code: 'kn', name: 'ಕನ್ನಡ', nameEn: 'Kannada', color: 'from-purple-500 to-pink-500' },
    { code: 'ta', name: 'தமிழ்', nameEn: 'Tamil', color: 'from-purple-500 to-pink-500' },
  ];

  const handleLanguageSelect = (languageCode) => {
    setSelectedLanguage(languageCode);
  };

  const handleContinue = () => {
    if (selectedLanguage) {
      setLanguage(selectedLanguage);
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen app-shell flex items-center justify-center p-4">
      <div className="app-card p-8 w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-900/60 rounded-full mb-4 border border-slate-700">
            <Globe className="text-cyan-300" size={40} />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Choose Your Language</h1>
          <p className="text-gray-600">Select your preferred language for music recommendations</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {languages.map((language) => {
            const isSelected = selectedLanguage === language.code;
            return (
              <button
                key={language.code}
                onClick={() => handleLanguageSelect(language.code)}
                className={`app-panel relative p-6 transition-all transform hover:scale-105 ${
                  isSelected
                    ? 'ring-2 ring-cyan-400 shadow-2xl'
                    : 'shadow-md hover:shadow-lg'
                }`}
              >
                <div className="relative flex flex-col items-center gap-2 text-slate-100">
                  <span className="text-3xl font-bold">{language.name}</span>
                  <span className="text-sm font-medium opacity-90">{language.nameEn}</span>
                </div>
                {isSelected && (
                  <div className="absolute top-3 right-3 bg-slate-900 text-cyan-300 rounded-full p-1 shadow-lg">
                    <Check size={20} strokeWidth={3} />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <button
          onClick={handleContinue}
          disabled={!selectedLanguage}
          className={`w-full py-3 rounded-lg font-semibold transition ${
            selectedLanguage
              ? 'bg-purple-500 hover:bg-purple-600 text-white'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
