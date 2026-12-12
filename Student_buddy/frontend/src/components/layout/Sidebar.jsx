import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Activity, BarChart3, BookOpen, CalendarDays, CalendarCheck2, ChevronLeft, ClipboardList, FileText, GraduationCap, HelpCircle, LayoutDashboard, LogOut, Repeat2, Settings, Sparkles, Trophy, Shield } from 'lucide-react';

const navGroups = [
  {
    label: 'Workspace',
    items: [
      { path: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
      { path: '/courses', label: 'Courses', icon: BookOpen },
      { path: '/timetable', label: 'Timetable', icon: CalendarDays },
      { path: '/syllabus', label: 'Syllabus', icon: ClipboardList },
      { path: '/tasks', label: 'Assignments & exams', icon: Activity },
      { path: '/materials', label: 'Study materials', icon: FileText },
    ],
  },
];

export default function Sidebar({ isOpen, setIsOpen }) {
  const location = useLocation();
  const { user, logout } = useAuth();
  const groups = [
    ...navGroups,
    { label: 'Study tools', items: [
      { path: '/ask', label: 'Ask AI', icon: Sparkles, featured: true },
      { path: '/study-planner', label: 'Study planner', icon: CalendarCheck2 },
      { path: '/quizzes', label: 'Practice quizzes', icon: GraduationCap },
      { path: '/revision', label: 'Revision center', icon: Repeat2 },
    ] },
    { label: 'Insights', items: [
      { path: '/progress', label: 'Progress reports', icon: BarChart3 },
      { path: '/notifications', label: 'Notifications', icon: Activity },
      { path: '/leaderboard', label: 'Class leaderboard', icon: Trophy },
    ] },
    ...(user?.role === 'admin' ? [{ label: 'Administration', items: [{ path: '/admin', label: 'Admin console', icon: Shield }] }] : []),
  ];
  const closeMobile = () => setIsOpen(false);
  const isActive = (item) => item.exact
    ? location.pathname === item.path
    : location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);

  return (
    <>
      {isOpen && <button type="button" onClick={closeMobile} className="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-[2px] md:hidden" aria-label="Close navigation" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col border-r border-border bg-white transition-transform duration-200 md:relative md:translate-x-0 ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:shadow-none'}`}>
        <div className="flex items-center justify-between px-5 py-5">
          <Link to="/" onClick={closeMobile} className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-lg font-semibold text-white shadow-sm">A</span>
            <span className="leading-tight"><span className="block text-[15px] font-semibold tracking-tight text-ink">Academia AI</span><span className="mt-1 block text-[10px] text-mute">Your study workspace</span></span>
          </Link>
          <button type="button" onClick={closeMobile} aria-label="Close navigation" className="rounded-lg p-2 text-mute hover:bg-forest-50 md:hidden"><ChevronLeft className="w-5 h-5" /></button>
        </div>

        <div className="mx-4 mb-3 rounded-xl border border-forest-100 bg-forest-50/70 px-3 py-2.5">
          <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-forest-700">Academic workspace</p>
          <p className="text-xs text-mute mt-1">Courses, materials and study tasks in one place.</p>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-3" aria-label="Main navigation">
          {groups.map((group) => (
            <section key={group.label}>
              <h2 className="px-3 mb-2 text-[11px] font-medium text-mute">{group.label}</h2>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item);
                  return (
                    <Link key={item.path} to={item.path} onClick={closeMobile} aria-current={active ? 'page' : undefined}
                      className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition-colors ${active ? 'bg-forest-50 text-forest-700' : 'text-slate-600 hover:bg-slate-50 hover:text-ink'} ${item.featured && !active ? 'text-indigo-700 hover:bg-indigo-50' : ''}`}>
                      <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? 'text-forest-700' : item.featured ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                      <span className="flex-1 truncate">{item.label}</span>
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-forest-600" />}
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </nav>

        <div className="border-t border-border p-3">
          <Link to="/settings" onClick={closeMobile} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] ${location.pathname === '/settings' ? 'bg-forest-50 text-forest-700' : 'text-slate-600 hover:bg-slate-50'}`}><Settings className="w-[18px] h-[18px] text-slate-400" />Settings</Link>
          <Link to="/help" onClick={closeMobile} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-slate-600 hover:bg-slate-50"><HelpCircle className="w-[18px] h-[18px] text-slate-400" />Help & support</Link>
          <div className="mt-3 flex items-center gap-3 border-t border-border px-2 pt-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">{user?.name?.charAt(0)?.toUpperCase() || 'S'}</div>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{user?.name || 'Student'}</p><p className="truncate text-[11px] text-mute">{user?.email || 'Account'}</p></div>
            <button type="button" onClick={logout} aria-label="Sign out" title="Sign out" className="rounded-lg p-2 text-mute hover:bg-error-light hover:text-error-dark"><LogOut className="w-4 h-4" /></button>
          </div>
        </div>
      </aside>
    </>
  );
}
