import { Menu, Search, User, X, ChevronDown } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { courseAPI } from '../../api/courses';
import { taskAPI } from '../../api/tasks';
import { materialAPI } from '../../api/materials';
import { quizAPI } from '../../api/quizzes';

const pageTitles = {
  '/': 'Dashboard', '/courses': 'Courses', '/tasks': 'Assignments & exams', '/assignments': 'Assignments & exams',
  '/timetable': 'Timetable', '/syllabus': 'Syllabus', '/materials': 'Study materials', '/materials/upload': 'Upload material',
  '/ask': 'Ask AI', '/quizzes': 'Practice quizzes', '/settings': 'Settings', '/help': 'Help & support',
  '/study-planner': 'Study planner', '/revision': 'Revision center', '/progress': 'Progress', '/notifications': 'Notifications',
};

export default function Topbar({ user, onLogout, isOpen, setIsOpen }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [records, setRecords] = useState([]);
  const [profileOpen, setProfileOpen] = useState(false);
  const title = pageTitles[location.pathname]
    || (location.pathname.startsWith('/courses/') ? 'Course details' : location.pathname.startsWith('/quizzes/') ? 'Quiz' : 'Academia AI');

  useEffect(() => {
    let active = true;
    Promise.all([
      courseAPI.list().catch(() => ({ data: [] })),
      taskAPI.list().catch(() => ({ data: [] })),
      materialAPI.list().catch(() => ({ data: [] })),
      quizAPI.list().catch(() => ({ data: [] })),
    ]).then(([courses, tasks, materials, quizzes]) => {
      if (!active) return;
      setRecords([
        ...(courses.data || []).map((item) => ({ title: item.title, detail: item.code || 'Course', path: `/courses/${item._id}`, type: 'Course' })),
        ...(tasks.data || []).map((item) => ({ title: item.title, detail: item.course?.title || 'Task', path: '/tasks', type: 'Task' })),
        ...(materials.data || []).map((item) => ({ title: item.fileName, detail: item.course?.title || 'Material', path: '/materials', type: 'Material' })),
        ...(quizzes.data || []).map((item) => ({ title: item.title, detail: item.course?.title || 'Quiz', path: '/quizzes', type: 'Quiz' })),
      ]);
    });
    return () => { active = false; };
  }, []);

  const results = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return [];
    return records.filter((item) => `${item.title} ${item.detail} ${item.type}`.toLowerCase().includes(text)).slice(0, 7);
  }, [query, records]);

  return (
    <header className="relative z-30 flex min-h-[64px] items-center gap-3 border-b border-border bg-white px-3 sm:px-5 lg:px-7">
      <button type="button" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle navigation" className="rounded-lg p-2 text-slate-500 hover:bg-slate-50 md:hidden"><Menu className="w-5 h-5" /></button>
      <div className="min-w-[140px] flex-1 sm:flex-none">
        <h1 className="text-sm font-semibold text-ink sm:text-base">{title}</h1>
        <p className="hidden text-[11px] text-mute sm:block">Academia AI workspace</p>
      </div>

      <div className="relative ml-auto w-full max-w-md sm:mx-auto sm:flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Escape') setQuery(''); }} placeholder="Search your workspace" aria-label="Search your workspace" className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-9 text-sm text-ink outline-none transition focus:border-forest-300 focus:bg-white focus:ring-2 focus:ring-forest-100" />
        {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-mute hover:text-ink"><X className="w-4 h-4" /></button>}
        {query && <div className="absolute left-0 right-0 top-full mt-2 max-h-80 overflow-y-auto rounded-xl border border-border bg-white p-1.5 shadow-lg">
          {results.length ? results.map((item, index) => <button key={`${item.type}-${item.title}-${index}`} type="button" onClick={() => { navigate(item.path); setQuery(''); }} className="w-full rounded-lg px-3 py-2 text-left hover:bg-slate-50"><span className="block truncate text-sm font-medium text-ink">{item.title}</span><span className="text-xs text-mute">{item.type} · {item.detail}</span></button>) : <p className="p-3 text-center text-sm text-mute">No matching records</p>}
        </div>}
      </div>

      <div className="relative hidden sm:block">
        <button type="button" onClick={() => setProfileOpen((value) => !value)} aria-label="Open account menu" className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-50">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">{user?.name?.charAt(0)?.toUpperCase() || <User className="w-4 h-4" />}</span>
          <span className="hidden max-w-28 truncate text-xs font-medium text-slate-700 lg:block">{user?.name?.split(' ')[0] || 'Account'}</span>
          <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 lg:block" />
        </button>
        {profileOpen && <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-white p-1.5 shadow-lg">
          <div className="border-b border-border px-3 py-2.5"><p className="truncate text-sm font-medium text-ink">{user?.name}</p><p className="truncate text-xs text-mute">{user?.email}</p></div>
          <button type="button" onClick={() => { navigate('/settings'); setProfileOpen(false); }} className="w-full rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-slate-50">Account settings</button>
          <button type="button" onClick={onLogout} className="w-full rounded-lg px-3 py-2 text-left text-sm text-error-dark hover:bg-error-light">Sign out</button>
        </div>}
      </div>
    </header>
  );
}
