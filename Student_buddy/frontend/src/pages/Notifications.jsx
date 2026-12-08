import { useState } from 'react';
import {
  Bell,
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { Card, Button, Badge } from '../components/ui';

const NOTIFICATIONS = [
  { id: 1, title: 'Assignment Due', message: 'Data Structures problem set due tomorrow', type: 'deadline', time: '2 hours ago', read: false, course: 'CS 301' },
  { id: 2, title: 'Quiz Available', message: 'Biology Midterm Quiz is ready to attempt', type: 'quiz', time: '5 hours ago', read: false, course: 'Biology 101' },
  { id: 3, title: 'Study Reminder', message: "Review Newton's Laws for tomorrow's session", type: 'reminder', time: '1 day ago', read: true, course: 'Physics 201' },
  { id: 4, title: 'Material Uploaded', message: 'New lecture slides available for Calculus', type: 'material', time: '2 days ago', read: true, course: 'Math 301' },
  { id: 5, title: 'Exam Scheduled', message: 'Final exam scheduled for Dec 15', type: 'deadline', time: '3 days ago', read: true, course: 'CS 301' },
];

const TYPE_CONFIG = {
  deadline: { label: 'Deadline', variant: 'error', icon: AlertCircle },
  quiz: { label: 'Quiz', variant: 'terra', icon: Clock },
  reminder: { label: 'Reminder', variant: 'warning', icon: Calendar },
  material: { label: 'Material', variant: 'success', icon: Bell },
};

const FILTERS = ['all', 'deadline', 'quiz', 'reminder', 'material'];

export default function Notifications() {
  const [filter, setFilter] = useState('all');
  const unreadCount = NOTIFICATIONS.filter((n) => !n.read).length;
  const filtered =
    filter === 'all'
      ? NOTIFICATIONS
      : NOTIFICATIONS.filter((n) => n.type === filter);

  return (
    <div className="page-container max-w-4xl">
      <div className="page-header mb-8">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-description">
            Stay on top of deadlines, quizzes, and reminders.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" onClick={() => {}}>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Mark all as read
            </span>
          </Button>
        )}
      </div>

      {/* Filter pills */}
      <div className="inline-flex flex-wrap gap-1 p-1 mb-6 rounded-xl bg-white border border-border shadow-sm">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === f
                ? 'bg-forest-700 text-white shadow-sm'
                : 'text-mute hover:text-ink hover:bg-forest-50'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state py-20">
          <div className="w-16 h-16 rounded-2xl bg-forest-50 flex items-center justify-center text-forest-700 mb-4">
            <Bell className="w-8 h-8" />
          </div>
          <h3 className="font-serif text-lg font-bold text-ink mb-1">
            No notifications
          </h3>
          <p className="text-body-sm text-mute">You&apos;re all caught up.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((n) => {
            const config = TYPE_CONFIG[n.type];
            const Icon = config.icon;
            const cardClass = `card !p-4 flex items-start justify-between gap-4 ${
              n.read ? '' : 'border-forest-700/30 bg-forest-50/40'
            }`;
            return (
              <div key={n.id} className={cardClass}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <Badge variant={config.variant}>
                      <span className="inline-flex items-center gap-1">
                        <Icon className="w-3 h-3" />
                        {config.label}
                      </span>
                    </Badge>
                    {!n.read && (
                      <span
                        className="w-2 h-2 rounded-full bg-terra-500"
                        aria-label="Unread"
                      />
                    )}
                  </div>
                  <h3
                    className={`font-bold ${
                      n.read ? 'text-mute' : 'text-ink'
                    }`}
                  >
                    {n.title}
                  </h3>
                  <p
                    className={`text-body-sm ${
                      n.read ? 'text-mute' : 'text-ink'
                    }`}
                  >
                    {n.message}
                  </p>
                  <div className="mt-2 flex items-center gap-3 flex-wrap">
                    <span className="text-[10px] text-mute flex items-center gap-1">
                      <Clock className="w-3 h-3 shrink-0" />
                      {n.time}
                    </span>
                    <span className="text-[10px] text-mute">{n.course}</span>
                  </div>
                </div>
                {!n.read && (
                  <button
                    onClick={() => {}}
                    className="text-mute hover:text-forest-700 p-1.5 rounded-lg hover:bg-forest-50 transition-colors shrink-0"
                    aria-label="Dismiss notification"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}