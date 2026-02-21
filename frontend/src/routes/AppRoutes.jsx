import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Login from '../pages/Login';
import Register from '../pages/Register';
import LanguageSelection from '../pages/LanguageSelection';
import Home from '../pages/Home';
import Search from '../pages/Search';
import Camera from '../components/Camera';
import Library from '../pages/Library';
import Account from '../pages/Account';
import Settings from '../pages/Settings';
import BottomNav from '../components/BottomNav';

function ProtectedRoute({ children }) {
  const { token, language } = useAuth();
  
  if (!token) {
    return <Navigate to="/login" />;
  }
  
  if (!language) {
    return <Navigate to="/language-selection" />;
  }
  
  return children;
}

export default function AppRoutes() {
  const { token, language } = useAuth();
  const location = useLocation();

  // Routes where bottom nav should NOT be shown
  const hideBottomNavRoutes = ['/login', '/register', '/language-selection'];
  const shouldShowBottomNav = token && language && !hideBottomNavRoutes.includes(location.pathname);

  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Language Selection - Semi-Protected (requires login only) */}
        <Route 
          path="/language-selection" 
          element={token ? <LanguageSelection /> : <Navigate to="/login" />} 
        />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/search"
          element={
            <ProtectedRoute>
              <Search />
            </ProtectedRoute>
          }
        />
        <Route
          path="/camera"
          element={
            <ProtectedRoute>
              <div className="pb-24 min-h-screen app-shell">
                <div className="p-4 sm:p-8 max-w-6xl mx-auto">
                  <Camera />
                </div>
              </div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/library"
          element={
            <ProtectedRoute>
              <Library />
            </ProtectedRoute>
          }
        />
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <Account />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* Catch all - redirect to home */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>

      {/* Bottom Navigation - Show only on protected routes */}
      {shouldShowBottomNav && <BottomNav />}
    </>
  );
}
