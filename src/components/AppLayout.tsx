import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  ClipboardCheck,
  FileText,
  FolderKanban,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  UserCircle,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNetworkStatus } from '../contexts/NetworkContext';

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
}

export function AppLayout() {
  const { user, settings, logout } = useAuth();
  const { isOnline } = useNetworkStatus();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (!user) return null;

  const entrepreneurNav: NavItem[] = [
    { label: 'Dashboard', to: '/entrepreneur/dashboard', icon: LayoutDashboard },
    { label: 'Business Ideas', to: '/entrepreneur/ideas', icon: Lightbulb },
    { label: 'Submit New Idea', to: '/entrepreneur/ideas/new', icon: Sparkles },
    { label: 'Business Plans', to: '/entrepreneur/plans', icon: FileText },
    { label: 'Assistance Requests', to: '/entrepreneur/assistance', icon: HelpCircle },
    { label: 'Training Programs', to: '/entrepreneur/trainings', icon: GraduationCap },
    { label: 'My Profile', to: '/entrepreneur/profile', icon: UserCircle },
  ];

  const municipalNav: NavItem[] = [
    { label: 'Municipal Dashboard', to: '/municipal/dashboard', icon: LayoutDashboard },
    { label: 'Plan Review Queue', to: '/municipal/reviews', icon: ClipboardCheck },
    { label: 'Assistance Requests', to: '/municipal/assistance', icon: HelpCircle },
    { label: 'Training Management', to: '/municipal/trainings', icon: GraduationCap },
    { label: 'Reports & Exports', to: '/municipal/reports', icon: BarChart3 },
  ];

  const adminNav: NavItem[] = [
    { label: 'Admin Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'User Management', to: '/admin/users', icon: Users },
    { label: 'Categories', to: '/admin/categories', icon: FolderKanban },
    { label: 'AI References', to: '/admin/ai-references', icon: BookOpen },
    { label: 'System Settings', to: '/admin/settings', icon: Settings },
    { label: 'Activity Logs', to: '/admin/activity-logs', icon: Activity },
    { label: 'Plan Review Queue', to: '/municipal/reviews', icon: ClipboardCheck },
    { label: 'Training Management', to: '/municipal/trainings', icon: GraduationCap },
    { label: 'Reports & Exports', to: '/municipal/reports', icon: BarChart3 },
  ];

  const navItems =
    user.role === 'admin'
      ? adminNav
      : user.role === 'municipal_personnel'
        ? municipalNav
        : entrepreneurNav;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const renderNav = (closeOnSelect = false) => (
    <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => closeOnSelect && setDrawerOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand-700 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
      <NavLink
        to="/notifications"
        onClick={() => closeOnSelect && setDrawerOpen(false)}
        className={({ isActive }) =>
          `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
            isActive
              ? 'bg-brand-700 text-white shadow-xs'
              : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
          }`
        }
      >
        <span className="flex items-center gap-3">
          <Bell className="h-4 w-4 shrink-0" />
          Notifications
        </span>
        {(user.unread_notifications_count ?? 0) > 0 && (
          <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-semibold text-white">
            {user.unread_notifications_count}
          </span>
        )}
      </NavLink>
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 bg-white">
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-200">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 text-white">
            <Briefcase className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <Link to="/" className="block text-sm font-bold text-slate-900 truncate">
              NegosyoConnect AI
            </Link>
            <p className="text-[11px] text-slate-500 truncate">{settings.municipality_name}</p>
          </div>
        </div>
        {renderNav(false)}
        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-800 text-xs font-bold shrink-0">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.role_label}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between px-4 py-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-brand-700" />
                <span className="font-bold text-slate-900 text-sm">NegosyoConnect AI</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-800"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNav(true)}
            <div className="border-t border-slate-200 p-4">
              <p className="text-sm font-medium text-slate-900 truncate">{user.name}</p>
              <p className="text-xs text-slate-500 mb-3">{user.role_label}</p>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 backdrop-blur px-4 py-3 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs font-medium text-slate-500">{settings.municipality_name}</p>
              <p className="text-xs text-slate-400">Advisory Entrepreneurship Planning Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {!isOnline && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-medium text-rose-700">
                <WifiOff className="h-3.5 w-3.5" />
                Offline — AI &amp; sync require internet
              </span>
            )}
            <Link
              to="/notifications"
              className="relative rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {(user.unread_notifications_count ?? 0) > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                  {user.unread_notifications_count}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
