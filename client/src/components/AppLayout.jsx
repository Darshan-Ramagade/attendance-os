import { useState, useEffect, useRef } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ClipboardCheck, History, Trash2, BarChart3,
  FileText, BookOpen, Users, CalendarDays, Settings, LogOut, Sun, Moon, Menu, X, ChevronDown,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/attendance', label: 'Take Attendance', icon: ClipboardCheck },
  { to: '/history', label: 'History', icon: History },
  { to: '/recycle-bin', label: 'Recycle Bin', icon: Trash2 },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/subjects', label: 'Subjects', icon: BookOpen },
  { to: '/divisions', label: 'Divisions', icon: Users },
  { to: '/holidays', label: 'Holidays', icon: CalendarDays },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function AppLayout() {
  const { teacher, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const SidebarContent = (
    <>
      <div className="h-16 px-5 border-b border-border flex items-center justify-between shrink-0">
        <span className="font-display text-lg text-ink">AttendanceOS</span>
        <button onClick={() => setMobileOpen(false)} className="md:hidden text-ink-muted">
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to || location.pathname.startsWith(to + '/');
          return (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors
                ${active ? 'bg-accent-soft text-accent font-medium' : 'text-ink-muted hover:bg-accent-soft hover:text-ink'}`}
            >
              <Icon size={17} />
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );

  return (
    <div className="min-h-screen flex bg-paper">
      <aside className="hidden md:flex w-60 shrink-0 border-r border-border bg-surface flex-col">
        {SidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-surface flex flex-col">
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border bg-surface flex items-center justify-between px-4 md:px-6 shrink-0">
          <button onClick={() => setMobileOpen(true)} className="md:hidden text-ink-muted">
            <Menu size={22} />
          </button>
          <span className="md:hidden font-display text-ink">AttendanceOS</span>

          <div className="flex items-center gap-3 ml-auto">
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="h-9 w-9 rounded-lg border border-border flex items-center justify-center text-ink-muted hover:bg-accent-soft hover:text-ink transition-colors"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <div className="h-6 w-px bg-border" />

            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-accent-soft transition-colors"
              >
                <div className="h-8 w-8 rounded-full bg-accent text-white flex items-center justify-center text-xs font-medium shrink-0">
                  {teacher?.name?.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm text-ink hidden sm:inline">{teacher?.name}</span>
                <ChevronDown size={14} className="text-ink-muted hidden sm:inline" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-xl shadow-lg py-1.5 z-30">
                  <div className="px-3 py-2 border-b border-border">
                    <p className="text-sm font-medium text-ink truncate">{teacher?.name}</p>
                    <p className="text-xs text-ink-muted truncate">{teacher?.email}</p>
                  </div>
                  <Link
                    to="/settings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-accent-soft"
                  >
                    <Settings size={15} /> Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-absent hover:bg-absent/10 w-full"
                  >
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}