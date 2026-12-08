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
        ...(courses.data || []).map((item) => ({
          title: item.title,
          detail: item.code || 'Course',
          path: `/courses/${item._id}`,
          type: 'Course',
        })),
        ...(taskRes.data || []).map((item) => ({
          title: item.title,
          detail: 'Task',
          path: '/tasks',
          type: 'Task',
        })),
        ...(materials.data || []).map((item) => ({
          title: item.fileName,
          detail: 'Material',
          path: '/materials',
          type: 'Material',
        })),
        ...(quizzes.data || []).map((item) => ({
          title: item.title,
          detail: item.course?.title || 'Quiz',
          path: '/quizzes',
          type: 'Quiz',
        })),
      ]);
    });
  }, [location.pathname]);

  const results = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return [];
    return records
      .filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(text))
      .slice(0, 8);
  }, [query, records]);

  const upcomingTasks = tasks.filter((task) => task.status !== 'completed');
  const firstSegment = location.pathname.split('/')[1];
  const title =
    location.pathname === '/'
      ? 'Dashboard'
      : firstSegment
      ? firstSegment.charAt(0).toUpperCase() + firstSegment.slice(1)
      : 'Dashboard';

  return (
    <header className="bg-white border-b border-border px-3 sm:px-4 md:px-6 py-3 flex items-center gap-2 sm:gap-3 relative z-30">
      {/* Mobile menu toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden p-2 rounded-lg hover:bg-forest-50 transition-colors"
        aria-label="Toggle navigation"
      >
        <Menu className="w-5 h-5 text-forest-600" />
      </button>

      {/* Page title */}
      <h2 className="font-serif font-bold text-base sm:text-lg text-ink shrink-0 tracking-tight">
        {title}
      </h2>

      {/* Search */}
      <div className="relative flex-1 max-w-lg mx-auto">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mute pointer-events-none" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search courses, tasks, materials..."
          className="input-field !py-2.5 pl-10 pr-10 text-sm"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded text-mute hover:text-ink"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {query && (
          <div className="absolute top-full mt-2 w-full bg-white border border-border rounded-xl shadow-lg p-1.5 animate-scale-in origin-top">
            {results.length ? (
              results.map((item) => (
                <button
                  key={`${item.type}-${item.title}`}
                  onClick={() => {
                    navigate(item.path);
                    setQuery('');
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-forest-50 transition-colors"
                >
                  <span className="block text-sm font-medium text-ink truncate">
                    {item.title}
                  </span>
                  <span className="text-[11px] text-mute">
                    {item.type} • {item.detail}
                  </span>
                </button>
              ))
            ) : (
              <p className="p-3 text-sm text-mute text-center">No matching records</p>
            )}
          </div>
        )}
      </div>

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => setNotificationsOpen((v) => !v)}
          className="p-2 rounded-lg hover:bg-forest-50 relative transition-colors"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5 text-forest-600" />
          {upcomingTasks.length > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-terra-500 rounded-full ring-2 ring-white" />
          )}
        </button>

        {notificationsOpen && (
          <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-1.5rem)] bg-white border border-border rounded-xl shadow-lg p-2 animate-scale-in origin-top-right">
            <p className="px-2 py-1.5 font-serif font-semibold text-sm text-ink">
              Notifications
            </p>
            {upcomingTasks.length ? (
              upcomingTasks.slice(0, 5).map((task) => (
                <button
                  key={task._id}
                  onClick={() => {
                    navigate('/tasks');
                    setNotificationsOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-forest-50 transition-colors"
                >
                  <p className="text-sm font-medium text-ink truncate">{task.title}</p>
                  <p className="text-[11px] text-mute">
                    Pending • Due{' '}
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString()
                      : 'No date'}
                  </p>
                </button>
              ))
            ) : (
              <p className="text-sm text-mute px-3 py-3">
                You have no pending notifications.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Profile */}
      <div className="relative">
        <button
          onClick={() => setProfileOpen((v) => !v)}
          className="w-9 h-9 rounded-full bg-gradient-to-br from-[#2563EB] to-[#6366F1] text-white flex items-center justify-center font-semibold text-sm shadow-sm hover:shadow-md transition-shadow"
          aria-label="Open profile menu"
        >
          {user?.name?.charAt(0)?.toUpperCase() || <User className="w-4 h-4" />}
        </button>

        {profileOpen && (
          <div className="absolute right-0 mt-2 w-56 bg-white border border-border rounded-xl shadow-lg p-1.5 animate-scale-in origin-top-right">
            <div className="px-3 py-2.5 border-b border-border mb-1">
              <p className="text-sm font-medium text-ink truncate">
                {user?.name}
              </p>
              <p className="text-[11px] text-mute truncate">{user?.email}</p>
            </div>
            <button
              onClick={() => {
                navigate('/settings');
                setProfileOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-forest-50 transition-colors text-ink"
            >
              Account settings
            </button>
            <button
              onClick={onLogout}
              className="w-full text-left px-3 py-2 text-sm text-error-dark rounded-lg hover:bg-error-light transition-colors"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}