import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  LayoutDashboard,
  BookOpen,
  CheckCircle2,
  Calendar,
  FileText,
  Sparkles,
  GraduationCap,
  BarChart3,
  Settings,
  HelpCircle,
  User,
  LogOut,
  Menu,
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
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-sm md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      <aside className="fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-border flex flex-col transform transition-transform duration-300 md:relative md:inset-y-0 md:left-0 md:transform-none md:w-64 md:shadow-none md:border-r">
        <div className="flex items-center justify-between px-6 py-6 border-b border-border bg-white">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-forest-700 flex items-center justify-center group-hover:scale-105 transition-transform duration-200 shadow-card">
              <span className="text-white font-serif font-bold text-lg">A</span>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-serif font-bold text-lg text-ink tracking-tight">Academia</span>
              <span className="text-[10px] font-semibold text-mute uppercase tracking-wider mt-0.5">AI</span>
            </div>
          </Link>
          <button
            onClick={() => setIsOpen(false)}
            className="md:hidden p-2.5 text-forest-500 hover:text-forest-700 rounded-xl hover:bg-forest-50"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.label} className="mx-3 mb-3 mt-4 first:mt-0">
              <h3 className="px-3 text-[10px] font-semibold text-gray tracking-wider uppercase mb-2">{group.label}</h3>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-body-sm font-medium transition-all duration-200 ${
                      isActive(item.path)
                        ? 'nav-item-active'
                        : 'text-mute hover:bg-forest-50 hover:text-forest-700 hover:border-forest-100 border border-transparent'
                    }`}
                  >
                    <Icon className={`nav-icon text-forest-500 ${isActive(item.path) ? 'text-forest-700' : ''}`} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-border/50 w-full mx-6">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-body-sm font-medium text-error-dark hover:bg-error-light hover:text-error-dark transition-colors border border-transparent hover:border-error-light/30 mb-3"
          >
            <LogOut className="w-4 h-4 text-error-dark" />
            Sign out
          </button>
        </div>

        <div className="px-6 pb-4 pt-3 bg-white/50 backdrop-blur-md border-t border-border/50">
          {user && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-forest-50 flex items-center justify-center text-forest-600 font-semibold text-sm shadow-sm">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="hidden sm:flex flex-col leading-none min-w-0">
                <span className="text-sm font-medium text-ink truncate">{user?.name || 'User'}</span>
                <span className="text-[10px] text-mute truncate">{user?.email}</span>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
