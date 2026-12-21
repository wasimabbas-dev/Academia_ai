import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, Bell, BookOpen, CalendarCheck2, CalendarDays, CheckSquare, ClipboardList, FileText, GraduationCap, HelpCircle, LayoutDashboard, MoreHorizontal, Repeat2, Settings, Shield, Sparkles, Trophy, X } from 'lucide-react';

const primaryItems = [
  { path: '/', label: 'Home', Icon: LayoutDashboard, exact: true },
  { path: '/courses', label: 'Courses', Icon: BookOpen },
  { path: '/timetable', label: 'Schedule', Icon: CalendarDays },
  { path: '/ask', label: 'Ask AI', Icon: Sparkles },
];

const moreItems = [
  { path: '/syllabus', label: 'Syllabus', Icon: ClipboardList },
  { path: '/tasks', label: 'Assignments & exams', Icon: CheckSquare },
  { path: '/materials', label: 'Study materials', Icon: FileText },
  { path: '/quizzes', label: 'Quizzes and tests', Icon: GraduationCap },
  { path: '/study-planner', label: 'Study planner', Icon: CalendarCheck2 },
  { path: '/revision', label: 'Revision center', Icon: Repeat2 },
  { path: '/progress', label: 'Progress reports', Icon: BarChart3 },
  { path: '/notifications', label: 'Notifications', Icon: Bell },
  { path: '/leaderboard', label: 'Class leaderboard', Icon: Trophy },
  { path: '/settings', label: 'Settings', Icon: Settings },
  { path: '/help', label: 'Help & support', Icon: HelpCircle },
];

function isCurrent(pathname, item) {
  return item.exact ? pathname === item.path : pathname === item.path || pathname.startsWith(`${item.path}/`);
}

export default function MobileBottomNav({ isAdmin = false }) {
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const isMoreActive = moreItems.some((item) => isCurrent(location.pathname, item)) || (isAdmin && location.pathname.startsWith('/admin'));

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!moreOpen) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setMoreOpen(false); };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [moreOpen]);

  const destinations = isAdmin ? [...moreItems, { path: '/admin', label: 'Admin console', Icon: Shield }] : moreItems;

  return <>
    {moreOpen && <>
      <button type="button" aria-label="Close more menu" onClick={() => setMoreOpen(false)} className="fixed inset-0 z-[55] bg-slate-950/35 md:hidden" />
      <section role="dialog" aria-modal="true" aria-labelledby="mobile-more-title" className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-[56] max-h-[72dvh] overflow-y-auto rounded-t-3xl border border-border bg-[var(--surface)] p-4 pb-5 shadow-2xl md:hidden">
        <div className="mx-auto mb-4 h-1 w-9 rounded-full bg-slate-300" />
        <div className="mb-4 flex items-center justify-between"><div><h2 id="mobile-more-title" className="text-base font-semibold text-ink">More</h2><p className="mt-0.5 text-xs text-mute">Study tools, insights and settings</p></div><button type="button" onClick={() => setMoreOpen(false)} aria-label="Close more menu" className="flex h-11 w-11 items-center justify-center rounded-full text-mute hover:bg-slate-100"><X className="h-5 w-5" /></button></div>
        <nav className="grid grid-cols-2 gap-2" aria-label="More pages">
          {destinations.map(({ path, label, Icon }) => <Link key={path} to={path} onClick={() => setMoreOpen(false)} aria-current={isCurrent(location.pathname, { path }) ? 'page' : undefined} className={'flex min-h-14 items-center gap-3 rounded-xl border px-3 py-2.5 text-sm ' + (isCurrent(location.pathname, { path }) ? 'border-blue-200 bg-blue-50 text-blue-800' : 'border-border text-ink hover:bg-slate-50')}><Icon className="h-5 w-5 shrink-0 text-blue-700" /><span className="min-w-0 leading-5">{label}</span></Link>)}
        </nav>
      </section>
    </>}
    <nav className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-[60] border-t border-border bg-[var(--surface)] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_18px_rgba(15,23,42,0.08)] md:hidden" aria-label="Primary navigation">
      <div className="mx-auto grid h-16 max-w-xl grid-cols-5 px-1">
        {primaryItems.map(({ path, label, Icon, exact }) => {
          const active = !moreOpen && isCurrent(location.pathname, { path, exact });
          return <Link key={path} to={path} aria-current={active ? 'page' : undefined} className={'mx-0.5 my-1 flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium ' + (active ? 'mobile-nav-active bg-blue-50 text-blue-800' : 'text-slate-500 hover:bg-slate-50')}><Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} /><span className="max-w-full truncate">{label}</span></Link>;
        })}
        <button type="button" onClick={() => setMoreOpen((open) => !open)} aria-expanded={moreOpen} aria-label="More navigation options" className={'mx-0.5 my-1 flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium ' + (isMoreActive || moreOpen ? 'mobile-nav-active bg-blue-50 text-blue-800' : 'text-slate-500 hover:bg-slate-50')}><MoreHorizontal className="h-5 w-5" /><span>More</span></button>
      </div>
    </nav>
  </>;
}
