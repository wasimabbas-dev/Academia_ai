import { Search, User, X, Bell, CheckCheck, Settings, Moon, Sun } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { courseAPI } from '../../api/courses';
import { taskAPI } from '../../api/tasks';
import { materialAPI } from '../../api/materials';
import { quizAPI } from '../../api/quizzes';
import { notificationAPI } from '../../api/notifications';
import { useTheme } from '../../context/ThemeContext';

export default function Topbar({ user, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [records, setRecords] = useState([]);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notificationMenuRef = useRef(null);
  const profileMenuRef = useRef(null);
  const mobileSearchRef = useRef(null);
  const isDark = theme === 'dark' || (theme === 'system' && document.documentElement.classList.contains('dark'));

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

  useEffect(() => {
    let active = true;
    const refreshNotifications = async () => {
      try {
        const { data } = await notificationAPI.list();
        if (active) {
          const items = data.items || [];
          setNotifications(items); setUnreadCount(data.unreadCount || 0);
          if ('Notification' in window && Notification.permission === 'granted' && window.localStorage.getItem('academia-desktop-notifications') === 'enabled') {
            const now = Date.now();
            items.filter((item) => !item.readAt && item.dueAt && new Date(item.dueAt).getTime() <= now).forEach((item) => {
              const storageKey = `academia-notification-shown:${user?.id || user?.email}:${item._id}`;
              if (window.localStorage.getItem(storageKey)) return;
              const notice = new Notification(item.title, { body: item.message, tag: item._id });
              window.localStorage.setItem(storageKey, 'shown');
              notice.onclick = () => { window.focus(); navigate(item.link || '/notifications'); notice.close(); };
            });
          }
        }
      } catch { /* Keep the workspace usable while notifications are unavailable. */ }
    };
    refreshNotifications();
    const timer = window.setInterval(refreshNotifications, 5 * 60 * 1000);
    return () => { active = false; window.clearInterval(timer); };
  }, [user?.id]);

  useEffect(() => {
    if (!notificationOpen) return undefined;
    const closeOnOutsidePointer = (event) => {
      if (!notificationMenuRef.current?.contains(event.target)) setNotificationOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setNotificationOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [notificationOpen]);

  useEffect(() => {
    if (!profileOpen) return undefined;
    const closeOnOutsidePointer = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) setProfileOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setProfileOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [profileOpen]);

  useEffect(() => {
    if (mobileSearchOpen) mobileSearchRef.current?.focus();
  }, [mobileSearchOpen]);

  const markAllNotificationsRead = async () => {
    try {
      await notificationAPI.markAllRead();
      setNotifications((items) => items.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })));
      setUnreadCount(0);
    } catch { /* The notifications page will show an actionable error if this persists. */ }
  };

  const openNotification = async (item) => {
    if (!item.readAt) {
      try { await notificationAPI.markRead(item._id); } catch { /* Navigate even if marking read fails. */ }
    }
    setNotifications((items) => items.map((notification) => notification._id === item._id ? { ...notification, readAt: new Date().toISOString() } : notification));
    setUnreadCount((count) => Math.max(0, count - (item.readAt ? 0 : 1)));
    setNotificationOpen(false);
    navigate(item.link || '/notifications');
  };

  const results = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return [];
    return records.filter((item) => `${item.title} ${item.detail} ${item.type}`.toLowerCase().includes(text)).slice(0, 7);
  }, [query, records]);

  return (
    <header className="relative z-30 flex min-h-[60px] flex-wrap items-center gap-1.5 border-b border-border bg-[var(--surface)] px-3 sm:min-h-[64px] sm:gap-3 sm:px-5 md:flex-nowrap lg:px-7">
      <div className="flex min-w-0 flex-1 items-center gap-2 md:hidden">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-blue-700 to-indigo-700 text-sm font-semibold text-white">A</span>
        <span className="truncate text-sm font-semibold tracking-tight text-ink">Academia AI</span>
      </div>
      <button type="button" onClick={() => setMobileSearchOpen((open) => !open)} aria-label={mobileSearchOpen ? 'Close workspace search' : 'Search workspace'} aria-expanded={mobileSearchOpen} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-50 md:hidden">{mobileSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}</button>
      <div className="relative hidden w-full max-w-md flex-1 md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Escape') setQuery(''); }} placeholder="Search your workspace" aria-label="Search your workspace" className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-9 text-sm text-ink outline-none transition focus:border-forest-300 focus:bg-white focus:ring-2 focus:ring-forest-100" />
        {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-mute hover:text-ink"><X className="w-4 h-4" /></button>}
        {query && <div className="absolute left-0 right-0 top-full mt-2 max-h-80 overflow-y-auto rounded-xl border border-border bg-white p-1.5 shadow-lg">
          {results.length ? results.map((item, index) => <button key={`${item.type}-${item.title}-${index}`} type="button" onClick={() => { navigate(item.path); setQuery(''); }} className="w-full rounded-lg px-3 py-2 text-left hover:bg-slate-50"><span className="block truncate text-sm font-medium text-ink">{item.title}</span><span className="text-xs text-mute">{item.type} · {item.detail}</span></button>) : <p className="p-3 text-center text-sm text-mute">No matching records</p>}
        </div>}
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
      <div className="relative" ref={notificationMenuRef}>
        <button type="button" onClick={() => setNotificationOpen((value) => !value)} aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} aria-expanded={notificationOpen} className="relative flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-50 hover:text-ink">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[9px] font-semibold text-white">{unreadCount > 9 ? '9+' : unreadCount}</span>}
        </button>
        {notificationOpen && <div className="absolute right-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-1rem))] overflow-hidden rounded-2xl border border-border bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-border px-4 py-3"><div><p className="text-sm font-semibold text-ink">Notifications</p><p className="text-[11px] text-mute">{unreadCount ? `${unreadCount} unread` : 'You’re all caught up'}</p></div><div className="flex items-center gap-1">{unreadCount > 0 && <button type="button" onClick={markAllNotificationsRead} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium text-forest-700 hover:bg-forest-50"><CheckCheck className="h-3.5 w-3.5" />Mark all read</button>}<button type="button" onClick={() => setNotificationOpen(false)} aria-label="Close notifications" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-ink"><X className="h-4 w-4" /></button></div></div>
          <div className="max-h-80 overflow-y-auto p-1.5">{notifications.slice(0, 7).length ? notifications.slice(0, 7).map((item) => <button key={item._id} type="button" onClick={() => openNotification(item)} className="flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left hover:bg-slate-50"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.readAt ? 'bg-slate-300' : 'bg-blue-600'}`} /><span className="min-w-0"><span className="block truncate text-xs font-medium text-ink">{item.title}</span><span className="mt-0.5 line-clamp-2 block text-[11px] leading-4 text-mute">{item.message}</span></span></button>) : <p className="px-4 py-8 text-center text-xs text-mute">No reminders yet. Add a deadline or study plan to see them here.</p>}</div>
          <button type="button" onClick={() => { setNotificationOpen(false); navigate('/notifications'); }} className="w-full border-t border-border px-4 py-3 text-center text-xs font-medium text-forest-700 hover:bg-slate-50">View all notifications</button>
        </div>}
      </div>
      <button type="button" onClick={() => navigate('/settings')} aria-label="Open settings" title="Settings" className={`hidden h-11 w-11 items-center justify-center rounded-xl transition-colors sm:flex ${location.pathname === '/settings' ? 'bg-forest-50 text-forest-700' : 'text-slate-500 hover:bg-slate-50 hover:text-ink'}`}>
        <Settings className="h-5 w-5" />
      </button>
      <button type="button" onClick={() => setTheme(isDark ? 'light' : 'dark')} aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`} title={`Switch to ${isDark ? 'light' : 'dark'} mode`} className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-50 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 min-[360px]:flex">
        {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </button>
      <div className="relative shrink-0" ref={profileMenuRef}>
        <button type="button" onClick={() => setProfileOpen((value) => !value)} aria-label="Open account menu" title="Account menu" aria-expanded={profileOpen} className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-500">
          <span className="flex h-8 w-8 overflow-hidden items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">{user?.avatar ? <img src={user.avatar} alt="" className="h-full w-full object-cover" /> : user?.name?.charAt(0)?.toUpperCase() || <User className="w-4 h-4" />}</span>
        </button>
        {profileOpen && <div className="absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--surface)] p-1.5 text-[var(--text)] shadow-xl">
          <div className="flex items-start justify-between gap-3 border-b border-[var(--border-color)] px-3 py-2.5"><div className="min-w-0"><p className="truncate text-sm font-medium text-ink">{user?.name}</p><p className="truncate text-xs text-mute">{user?.email}</p></div><button type="button" onClick={() => setProfileOpen(false)} aria-label="Close account menu" className="-mr-1 -mt-1 shrink-0 rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-ink"><X className="h-4 w-4" /></button></div>
          <button type="button" onClick={() => { navigate('/settings'); setProfileOpen(false); }} className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-ink hover:bg-slate-100">Account settings</button>
          <button type="button" onClick={onLogout} className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-error-dark hover:bg-error-light">Sign out</button>
        </div>}
      </div>
      </div>
      {mobileSearchOpen && <div className="relative w-full pb-2 md:hidden">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input ref={mobileSearchRef} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Escape') setMobileSearchOpen(false); }} placeholder="Search courses, tasks, materials…" aria-label="Search your workspace" className="w-full rounded-xl border border-border bg-slate-50/70 py-3 pl-9 pr-4 text-sm text-ink outline-none focus:border-blue-400 focus:bg-[var(--surface)] focus:ring-2 focus:ring-blue-100" />
        {query && <div className="absolute left-0 right-0 top-full z-50 max-h-64 overflow-y-auto rounded-xl border border-border bg-[var(--surface)] p-1.5 shadow-lg">
          {results.length ? results.map((item, index) => <button key={`mobile-${item.type}-${item.title}-${index}`} type="button" onClick={() => { navigate(item.path); setQuery(''); setMobileSearchOpen(false); }} className="w-full rounded-lg px-3 py-2.5 text-left hover:bg-slate-50"><span className="block truncate text-sm font-medium text-ink">{item.title}</span><span className="text-xs text-mute">{item.type} · {item.detail}</span></button>) : <p className="p-3 text-center text-sm text-mute">No matching records</p>}
        </div>}
      </div>}
    </header>
  );
}
