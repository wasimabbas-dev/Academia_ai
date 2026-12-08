import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  FileText,
  Sparkles,
  GraduationCap,
  BarChart3,
  Settings,
  HelpCircle,
  LogOut,
  ChevronLeft,
  Book,
  ClipboardList,
  Activity,
  Bell,
} from 'lucide-react';

const navGroups = [
  {
    label: 'LEARN',
    items: [
      { path: '/', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/courses', label: 'My Courses', icon: BookOpen },
      { path: '/timetable', label: 'Timetable', icon: Calendar },
      { path: '/syllabus', label: 'Syllabus', icon: Book },
    ],
  },
  {
    label: 'MANAGE',
    items: [
      { path: '/assignments', label: 'Assignments', icon: ClipboardList },
      { path: '/quizzes', label: 'Quizzes & Exams', icon: GraduationCap },
      { path: '/materials', label: 'Study Materials', icon: FileText },
    ],
  },
  {
    label: 'AI INTELLIGENCE',
    items: [
      { path: '/ask', label: 'AI Study Assistant', icon: Sparkles },
      { path: '/study-planner', label: 'Study Planner', icon: Activity },
      { path: '/revision', label: 'Revision Center', icon: ClipboardList },
      { path: '/progress', label: 'Progress & Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'ACTIVITY',
    items: [{ path: '/notifications', label: 'Notifications', icon: Bell }],
  },
  {
    label: 'ACCOUNT',
    items: [
      { path: '/settings', label: 'Settings', icon: Settings },
      { path: '/help', label: 'Help & Support', icon: HelpCircle },
    ],
  },
];

export default function Sidebar({ isOpen, setIsOpen }) {
  const location = useLocation();
  const { user, logout } = useAuth();

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm md:hidden animate-fade-in"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 md:w-64 bg-white border-r border-border flex flex-col transition-transform duration-300 ease-out md:relative md:inset-y-0 md:left-0 md:translate-x-0 md:w-64 md:shadow-none ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-border">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#6366F1] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-200">
              <span className="text-white font-serif font-bold text-lg leading-none">A</span>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-serif font-bold text-base text-ink tracking-tight">
                Academia
              </span>
              <span className="text-[10px] font-semibold text-mute uppercase tracking-[0.18em] mt-1">
                AI
              </span>
            </div>
          </Link>
          <button
            onClick={() => setIsOpen(false)}
            className="md:hidden p-2 text-forest-500 hover:text-forest-700 rounded-lg hover:bg-forest-50 transition-colors"
            aria-label="Close navigation"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              <h3 className="px-3 mb-2 text-[10px] font-bold text-gray uppercase tracking-[0.18em]">
                {group.label}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsOpen(false)}
                      className={`group relative flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 border ${
                        active
                          ? 'bg-gradient-to-r from-forest-50 to-transparent text-forest-700 border-transparent shadow-sm'
                          : 'text-mute hover:bg-forest-50 hover:text-forest-700 border-transparent'
                      }`}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-0.5 rounded-full bg-forest-700"
                        />
                      )}
                      <Icon
                        className={`w-5 h-5 shrink-0 transition-colors ${
                          active
                            ? 'text-forest-700'
                            : 'text-forest-500 group-hover:text-forest-700'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sign out */}
        <div className="px-3 pt-3 pb-1">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-error-dark hover:bg-error-light transition-colors border border-transparent hover:border-error-light/40"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>

        {/* User footer */}
        <div className="px-4 py-3 mt-1 border-t border-border">
          {user && (
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#2563EB] to-[#6366F1] flex items-center justify-center text-white font-semibold text-sm shadow-sm shrink-0">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="flex flex-col leading-tight min-w-0">
                <span className="text-sm font-semibold text-ink truncate">
                  {user?.name || 'User'}
                </span>
                <span className="text-[11px] text-mute truncate">
                  {user?.email}
                </span>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}