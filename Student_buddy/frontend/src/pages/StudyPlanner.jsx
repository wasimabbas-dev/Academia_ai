import { useState } from 'react';
import { Calendar, Clock, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { Card, Button, Badge } from '../components/ui';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const MOCK_SESSIONS = [
  { id: 1, day: 'Monday', time: '09:00', course: 'Data Structures', topic: 'Trees & Graphs', type: 'ai', completed: true },
  { id: 2, day: 'Monday', time: '14:00', course: 'Psychology', topic: 'Cognitive Development', type: 'ai', completed: false },
  { id: 3, day: 'Tuesday', time: '10:00', course: 'CS 301', topic: 'Algorithms Review', type: 'scheduled', completed: false },
  { id: 4, day: 'Tuesday', time: '16:00', course: 'Data Structures', topic: 'Hash Tables', type: 'ai', completed: false },
  { id: 5, day: 'Wednesday', time: '11:00', course: 'Psychology', topic: 'Memory & Learning', type: 'scheduled', completed: false },
  { id: 6, day: 'Thursday', time: '09:00', course: 'CS 301', topic: 'Database Design', type: 'ai', completed: false },
  { id: 7, day: 'Friday', time: '13:00', course: 'Data Structures', topic: 'Sorting Algorithms', type: 'scheduled', completed: false },
];

export default function StudyPlanner() {
  const [todayIndex] = useState(() =>
    new Date().getDay() === 0 ? 6 : new Date().getDay() - 1
  );
  const aiSessions = MOCK_SESSIONS.filter((s) => s.type === 'ai');
  const scheduledSessions = MOCK_SESSIONS.filter(
    (s) => s.type === 'scheduled'
  );
  const completedCount = MOCK_SESSIONS.filter((s) => s.completed).length;

  return (
    <div className="page-container max-w-6xl">
      <div className="page-header mb-8">
        <div>
          <h1 className="page-title">Study Planner</h1>
          <p className="page-description">
            Personalized sessions based on your courses and deadlines.
          </p>
        </div>
        <Button variant="primary" onClick={() => {}}>
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Regenerate Plan
          </span>
        </Button>
      </div>

      <div className="stats-grid mb-8">
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
              Total Sessions
            </p>
            <p className="font-serif text-2xl font-bold text-ink mt-1">
              {MOCK_SESSIONS.length}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-700 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
        </div>
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
              AI Recommendations
            </p>
            <p className="font-serif text-2xl font-bold text-ink mt-1">
              {aiSessions.length}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-terra-100 text-terra-700 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
              Scheduled
            </p>
            <p className="font-serif text-2xl font-bold text-ink mt-1">
              {scheduledSessions.length}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sage-200 text-sage-500 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
              Completed
            </p>
            <p className="font-serif text-2xl font-bold text-ink mt-1">
              {completedCount}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-success-light text-success-text flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-forest-700" />
          <h2 className="font-serif font-bold text-lg text-ink">This Week</h2>
        </div>
        <p className="hidden sm:block text-[11px] text-mute">
          AI recommendations are marked with a sparkle.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {DAYS.map((day, idx) => {
          const daySessions = MOCK_SESSIONS.filter((s) => s.day === day);
          const isToday = idx === todayIndex;

          const cardClasses = `card p-4 min-h-[180px] ${
            isToday ? 'border-forest-700/60 shadow-md' : ''
          }`;
          const dayBubbleClasses = `w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
            isToday
              ? 'bg-forest-700 text-white'
              : 'bg-forest-50 text-forest-700'
          }`;
          const dayTitleClasses = `font-serif font-bold text-base ${
            isToday ? 'text-forest-800' : 'text-ink'
          }`;

          return (
            <section key={day} className={cardClasses}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={dayBubbleClasses}>{idx + 1}</div>
                  <h3 className={dayTitleClasses}>{day}</h3>
                </div>
                {isToday && (
                  <Badge variant="terra">Today</Badge>
                )}
              </div>

              {daySessions.length === 0 ? (
                <p className="text-sm text-mute italic mt-6 text-center">
                  No sessions planned
                </p>
              ) : (
                <div className="space-y-2">
                  {daySessions.map((session) => {
                    const rowClasses = `p-3 rounded-xl border flex items-start gap-2.5 ${
                      session.completed
                        ? 'border-success-dark/30 bg-success-light/40'
                        : 'border-border bg-white'
                    }`;
                    const iconClasses = `shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5 ${
                      session.completed
                        ? 'bg-success-dark text-white'
                        : session.type === 'ai'
                        ? 'bg-terra-50 text-terra-700'
                        : 'bg-forest-50 text-forest-700'
                    }`;

                    return (
                      <div key={session.id} className={rowClasses}>
                        <div className={iconClasses}>
                          {session.completed ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : session.type === 'ai' ? (
                            '✨'
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-ink leading-tight">
                            {session.topic}
                          </p>
                          <p className="text-[10px] text-mute flex items-center gap-1 mt-1 flex-wrap">
                            <span>{session.course}</span>
                            <span>•</span>
                            <span>{session.time}</span>
                            {session.type === 'ai' && (
                              <span className="text-terra-700 font-semibold">
                                AI
                              </span>
                            )}
                          </p>
                        </div>
                        {!session.completed && (
                          <button
                            type="button"
                            className="text-forest-700 hover:text-forest-800 text-[11px] font-semibold px-2 py-1 rounded hover:bg-forest-50 transition-colors shrink-0"
                          >
                            Done
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="mt-10">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-4 h-4 text-forest-700" />
          <h3 className="font-serif font-bold text-base text-ink">
            AI Recommendations
          </h3>
        </div>
        <div className="space-y-2.5">
          {aiSessions
            .filter((s) => !s.completed)
            .map((session) => (
              <div
                key={session.id}
                className="flex items-start gap-3 p-4 rounded-xl border border-border bg-white hover:bg-forest-50/50 transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-terra-100 flex items-center justify-center text-terra-700 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-ink truncate">
                    {session.topic}
                  </p>
                  <p className="text-[11px] text-mute mt-0.5">
                    {session.course} • {session.day}, {session.time}
                  </p>
                  <p className="text-[11px] text-mute mt-1">
                    Recommended based on your upcoming deadlines.
                  </p>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => {}}
                  className="shrink-0"
                  aria-label="Mark session done"
                >
                  <CheckCircle2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}