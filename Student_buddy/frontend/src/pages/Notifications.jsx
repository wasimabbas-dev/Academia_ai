import { useState } from 'react';
import { Bell, Clock, Calendar, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { Card, Button, Badge } from '../components/ui';

const NOTIFICATIONS = [
  { id: 1, title: 'Assignment Due', message: 'Data Structures problem set due tomorrow', type: 'deadline', time: '2 hours ago', read: false, course: 'CS 301' },
  { id: 2, title: 'Quiz Available', message: 'Biology Midterm Quiz is ready to attempt', type: 'quiz', time: '5 hours ago', read: false, course: 'Biology 101' },
  { id: 3, title: 'Study Reminder', message: "Review Newton's Laws for tomorrow's session", type: 'reminder', time: '1 day ago', read: true, course: 'Physics 201' },
  { id: 4, title: 'Material Uploaded', message: 'New lecture slides available for Calculus', type: 'material', time: '2 days ago', read: true, course: 'Math 301' },
  { id: 5, title: 'Exam Scheduled', message: 'Final exam scheduled for Dec 15', type: 'deadline', time: '3 days ago', read: true, course: 'CS 301' },
];

const TYPE_CONFIG = {
  deadline: { label: 'Deadline', color: 'error', icon: AlertCircle },
  quiz: { label: 'Quiz', color: 'terra', icon: Clock },
  reminder: { label: 'Reminder', color: 'gold', icon: Calendar },
  material: { label: 'Material', color: 'forest', icon: Bell },
};

export default function Notifications() {
  const [filter, setFilter] = useState('all');
  const unreadCount = NOTIFICATIONS.filter(n => !n.read).length;

  const filtered = filter === 'all' ? NOTIFICATIONS : NOTIFICATIONS.filter(n => n.type === filter);

  return (
    <div className="page-container max-w-4xl">
      <div className="page-header mb-10">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-description">Stay on top of deadlines, quizzes, and reminders.</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onClick={() => {}}>
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Mark all as read
          </Button>
        )}
      </div>

      <div className="flex gap-2 mb-8">
        {['all', 'deadline', 'quiz', 'reminder', 'material'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={'px-3 py-2 rounded-lg text-xs font-medium transition-colors border ' + (filter === f ? 'bg-terra-100 text-terra-700 border-terra-200' : 'border-transparent text-mute hover:bg-forest-50')}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state py-20">
          <div className="w-16 h-16 rounded-2xl bg-forest-50 flex items-center justify-center text-forest-300 mb-4">
            <Bell className="w-8 h-8" />
          </div>
          <h3 className="font-serif text-lg font-bold text-ink mb-1">No notifications</h3>
          <p className="text-body-sm text-mute">You're all caught up.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => {
            const config = TYPE_CONFIG[n.type];
            const cls = 'card p-4 flex items-start justify-between gap-4 ' + (n.read ? '' : 'border-terra-200 bg-terra-50/50');
            return (
              <div key={n.id} className={cls}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={config.color} className="text-[10px] px-2 py-0.5">
                      {config.label}
                    </Badge>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-terra-500" />}
                  </div>
                  <h3 className={'font-bold text-ink ' + (!n.read ? '' : 'text-mute')}>{n.title}</h3>
                  <p className={'text-body-sm ' + (!n.read ? 'text-ink' : 'text-mute')}>{n.message}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="text-[10px] text-mute flex items-center gap-1">
                      <Clock className="w-3 h-3 shrink-0" />
                      {n.time}
                    </span>
                    <span className="text-[10px] text-mute">{n.course}</span>
                  </div>
                </div>
                {!n.read && (
                  <button onClick={() => {}} className="text-mute hover:text-forest-600 p-1.5">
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

