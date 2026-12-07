import { Menu, Bell, Search, User, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { courseAPI } from '../../api/courses';
import { taskAPI } from '../../api/tasks';
import { materialAPI } from '../../api/materials';
import { quizAPI } from '../../api/quizzes';

export default function Topbar({ user, onLogout, isOpen, setIsOpen }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [records, setRecords] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    Promise.all([
      courseAPI.list().catch(() => ({ data: [] })),
      taskAPI.list().catch(() => ({ data: [] })),
      materialAPI.list().catch(() => ({ data: [] })),
      quizAPI.list().catch(() => ({ data: [] })),
    ]).then(([courses, taskRes, materials, quizzes]) => {
      setTasks(taskRes.data || []);
      setRecords([
        ...(courses.data || []).map((item) => ({ title: item.title, detail: item.code || 'Course', path: `/courses/${item._id}`, type: 'Course' })),
        ...(taskRes.data || []).map((item) => ({ title: item.title, detail: 'Task', path: '/tasks', type: 'Task' })),
        ...(materials.data || []).map((item) => ({ title: item.fileName, detail: 'Material', path: '/materials', type: 'Material' })),
        ...(quizzes.data || []).map((item) => ({ title: item.title, detail: item.course?.title || 'Quiz', path: '/quizzes', type: 'Quiz' })),
      ]);
    });
  }, [location.pathname]);

  const results = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return [];
    return records.filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(text)).slice(0, 8);
  }, [query, records]);

  const upcomingTasks = tasks.filter((task) => task.status !== 'completed');
  const firstSegment = location.pathname.split('/')[1];
  const title = location.pathname === '/' ? 'Dashboard' : firstSegment ? firstSegment.charAt(0).toUpperCase() + firstSegment.slice(1) : 'Dashboard';

  return (
    <header className="bg-white border-b border-border px-4 md:px-6 py-3.5 flex items-center gap-3 relative z-30">
      <button onClick={() => setIsOpen(!isOpen)} className="md:hidden p-2.5 rounded-xl hover:bg-forest-50 transition-colors" aria-label="Toggle navigation">
        <Menu className="w-5 h-5 text-forest-600" />
      </button>
      <h2 className="font-serif font-bold text-lg text-ink shrink-0 tracking-tight">{title}</h2>
      <div className="relative flex-1 max-w-lg mx-auto">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-mute" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search courses, tasks, materials..."
          className="input-field pl-10 pr-10"
        />
        {query && <button onClick={() => setQuery('')} className="absolute right-3.5 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-mute" /></button>}
        {query && (
          <div className="absolute top-full mt-2.5 w-full bg-white border border-border rounded-2xl shadow-xl p-2">
            {results.length ? results.map((item) => (
              <button key={`${item.type}-${item.title}`} onClick={() => { navigate(item.path); setQuery(''); }} className="w-full text-left px-3.5 py-2.5 rounded-lg hover:bg-forest-50 transition-colors">
                <span className="block text-sm font-medium text-ink">{item.title}</span>
                <span className="text-[10px] text-mute">{item.type} \u2022 {item.detail}</span>
              </button>
            )) : <p className="p-3 text-sm text-mute text-center">No matching records</p>}
          </div>
        )}
      </div>
      <div className="relative">
        <button onClick={() => setNotificationsOpen((v) => !v)} className="p-2.5 rounded-xl hover:bg-forest-50 relative transition-colors" title="Notifications">
          <Bell className="w-5 h-5 text-forest-600" />
          {upcomingTasks.length > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-terra-500 rounded-full" />}
        </button>
        {notificationsOpen && (
          <div className="absolute right-0 mt-2.5 w-80 max-w-[calc(100vw-2rem)] bg-white border border-border rounded-2xl shadow-xl p-3">
            <p className="font-serif font-semibold text-ink mb-2">Notifications</p>
            {upcomingTasks.length ? upcomingTasks.slice(0, 5).map((task) => (
              <button key={task._id} onClick={() => { navigate('/tasks'); setNotificationsOpen(false); }} className="w-full text-left p-2.5 rounded-lg hover:bg-forest-50 transition-colors">
                <p className="text-sm font-medium text-ink">{task.title}</p>
                <p className="text-[10px] text-mute">Pending \u2022 Due {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}</p>
              </button>
            )) : <p className="text-sm text-mute p-3">You have no pending notifications.</p>}
          </div>
        )}
      </div>
      <div className="relative">
        <button onClick={() => setProfileOpen((v) => !v)} className="w-10 h-10 rounded-full bg-forest-700 text-white flex items-center justify-center font-semibold shadow-card">
          {user?.name?.charAt(0)?.toUpperCase() || <User className="w-4 h-4" />}
        </button>
        {profileOpen && (
          <div className="absolute right-0 mt-2.5 w-56 bg-white border border-border rounded-2xl shadow-xl p-2">
            <div className="px-3 py-2.5 border-b border-border mb-1">
              <p className="text-sm font-medium text-ink truncate">{user?.name}</p>
              <p className="text-[10px] text-mute truncate">{user?.email}</p>
            </div>
            <button onClick={() => { navigate('/settings'); setProfileOpen(false); }} className="w-full text-left px-3.5 py-2.5 text-sm rounded-lg hover:bg-forest-50 transition-colors">
              Account settings
            </button>
            <button onClick={onLogout} className="w-full text-left px-3.5 py-2.5 text-sm text-error-dark rounded-lg hover:bg-error-light transition-colors">
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

