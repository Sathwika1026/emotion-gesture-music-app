import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Camera, Library, User } from 'lucide-react';

export default function BottomNav() {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/search', icon: Search, label: 'Search' },
    { path: '/camera', icon: Camera, label: 'Camera' },
    { path: '/library', icon: Library, label: 'Library' },
    { path: '/account', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="app-nav fixed bottom-0 left-0 right-0 z-50">
      <div className="flex justify-around items-center py-1.5 px-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`app-nav-link flex flex-col items-center gap-0.5 p-1.5 rounded-lg transition-all text-xs ${
                isActive ? 'app-nav-link-active' : ''
              }`}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
