import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Bell, BookOpen, CalendarClock, CheckCheck, Clock3, GraduationCap, X } from 'lucide-react';
import { Button, EmptyState, Spinner, useToast } from '../../components/ui';
import { notificationAPI } from '../../api/notifications';

const filters = ['all', 'deadline', 'study', 'revision', 'quiz', 'system'];
const metadata = {
  deadline: { title: 'Deadline', icon: AlertCircle },
  study: { title: 'Study session', icon: CalendarClock },
  revision: { title: 'Revision', icon: BookOpen },
  quiz: { title: 'Quiz', icon: GraduationCap },
  system: { title: 'Update', icon: Bell },
};

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionId, setActionId] = useState('');
  const { addToast } = useToast();

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await notificationAPI.list();
      setItems(response.data.items || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (err) { setError(err.response?.data?.message || 'Notifications could not be loaded.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const visible = useMemo(() => items.filter((item) => filter === 'all' || item.type === filter), [items, filter]);

  const markRead = async (id) => {
    setActionId(id);
    try { await notificationAPI.markRead(id); setItems((current) => current.map((item) => item._id === id ? { ...item, readAt: new Date().toISOString() } : item)); setUnreadCount((value) => Math.max(0, value - 1)); }
    catch (err) { addToast(err.response?.data?.message || 'Could not update notification.', 'error'); }
    finally { setActionId(''); }
  };
  const markAll = async () => {
    setActionId('all');
    try { await notificationAPI.markAllRead(); setItems((current) => current.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() }))); setUnreadCount(0); addToast('All notifications marked as read.', 'success'); }
    catch (err) { addToast(err.response?.data?.message || 'Could not update notifications.', 'error'); }
    finally { setActionId(''); }
  };
  const dismiss = async (id) => {
    setActionId(id);
    const previous = items.find((item) => item._id === id);
    try { await notificationAPI.dismiss(id); setItems((current) => current.filter((item) => item._id !== id)); if (previous && !previous.readAt) setUnreadCount((value) => Math.max(0, value - 1)); }
    catch (err) { addToast(err.response?.data?.message || 'Could not dismiss notification.', 'error'); }
    finally { setActionId(''); }
  };

  return (
    <div className="page-container max-w-4xl">
      <header className="page-header"><div><p className="text-xs font-medium uppercase tracking-[0.12em] text-mute">Your reminders</p><h1 className="page-title mt-1">Notifications</h1><p className="page-description">Upcoming deadlines, study sessions, revision reviews and quiz updates.</p></div>{unreadCount > 0 && <Button variant="secondary" onClick={markAll} disabled={actionId === 'all'}><CheckCheck className="mr-2 h-4 w-4" />Mark all read</Button>}</header>
      <div className="mb-5 flex flex-wrap gap-1 rounded-xl border border-border bg-white p-1.5" role="group" aria-label="Filter notifications">{filters.map((item) => <button type="button" aria-pressed={filter === item} key={item} onClick={() => setFilter(item)} className={'rounded-lg px-3 py-1.5 text-xs font-medium capitalize ' + (filter === item ? 'bg-forest-700 text-white' : 'text-mute hover:bg-forest-50')}>{item}</button>)}</div>
      {loading ? <div className="flex min-h-64 items-center justify-center"><Spinner size="h-8 w-8" /></div>
        : error ? <section role="alert" className="rounded-xl border border-error-light bg-error-light/50 p-4 text-sm text-error-text">{error}<Button className="ml-3" variant="secondary" onClick={load}>Retry</Button></section>
          : !visible.length ? <EmptyState title={items.length ? 'No notifications in this filter' : 'You’re all caught up'} subtitle={items.length ? 'Choose another type to view your reminders.' : 'Academia AI creates in-app reminders from deadlines, study plans and review dates.'} icon={<Bell className="h-10 w-10 text-forest-700" />} />
            : <div className="space-y-2">{visible.map((item) => {
              const config = metadata[item.type] || metadata.system;
              const Icon = config.icon;
              return <article key={item._id} className={'relative flex gap-3 rounded-xl border p-4 pr-14 sm:p-5 sm:pr-16 ' + (item.readAt ? 'border-border bg-[var(--surface)]' : 'border-blue-200 bg-blue-50/50')}>
                <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] text-forest-700"><Icon className="h-5 w-5" /></span>
                <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-semibold text-ink">{item.title}</h2>{!item.readAt && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-800">New</span>}</div><p className="mt-1 text-sm leading-5 text-mute">{item.message}</p><p className="mt-2 flex items-center gap-1.5 text-[11px] text-mute"><Clock3 className="h-3.5 w-3.5" />{new Date(item.dueAt || item.createdAt).toLocaleString()}</p><div className="mt-3 flex flex-wrap gap-2">{item.link && <Link to={item.link} className="text-xs font-medium text-forest-700 hover:underline">Open related page</Link>}{!item.readAt && <button type="button" disabled={actionId === item._id} onClick={() => markRead(item._id)} className="text-xs font-medium text-mute hover:text-ink">Mark read</button>}</div></div>
                <button type="button" disabled={actionId === item._id} onClick={() => dismiss(item._id)} aria-label={'Dismiss ' + item.title} className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-lg text-mute hover:bg-[var(--background)] hover:text-ink"><X className="h-5 w-5" /></button>
              </article>;
            })}</div>}
    </div>
  );
}
