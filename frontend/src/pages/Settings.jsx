import { useAuth } from '../context/AuthContext';
import { getLanguageLabel } from '../utils/language';
import { LogOut, Globe, UserCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Settings() {
  const { user, logout, language } = useAuth();
  const navigate = useNavigate();

  const getLanguageName = () => (language ? getLanguageLabel(language) : 'Not set');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChangeLanguage = () => {
    navigate('/language-selection');
  };

  return (
    <div className="pb-24 min-h-screen app-shell">
      <div className="app-header">
        <div className="p-4 max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold">Settings</h1>
        </div>
      </div>

      <div className="p-4 max-w-4xl mx-auto">
        <div className="app-hero rounded-3xl p-6 text-white mb-6 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <UserCircle size={36} />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em]">Account</p>
              <h2 className="text-2xl font-bold mt-1">{user?.username || 'User'}</h2>
            </div>
          </div>
        </div>

        <div className="app-panel mb-6">
          <div className="p-4 border-b border-gray-200">
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Preferences</p>
          </div>
          <button
            onClick={handleChangeLanguage}
            className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition"
          >
            <div className="flex items-center gap-3">
              <Globe className="text-purple-600" size={24} />
              <div className="text-left">
                <p className="font-semibold text-gray-800">Language</p>
                <p className="text-sm text-gray-600">Current: {getLanguageName()}</p>
              </div>
            </div>
            <span className="text-gray-400">›</span>
          </button>
        </div>

        <div className="app-panel">
          <div className="p-4 border-b border-gray-200">
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Sign out</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition text-amber-500"
          >
            <div className="flex items-center gap-3">
              <LogOut size={20} />
              <span className="font-semibold">Logout</span>
            </div>
            <span className="text-gray-400">›</span>
          </button>
        </div>
      </div>
    </div>
  );
}
