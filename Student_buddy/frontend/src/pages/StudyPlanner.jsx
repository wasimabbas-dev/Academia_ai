import { useState } from 'react';
import { Calendar, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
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
  const [todayIndex] = useState(() => new Date().getDay() === 0 ? 6 : new Date().getDay() - 1);
  const aiSessions = MOCK_SESSIONS.filter(s => s.type === 'ai');
  const scheduledSessions = MOCK_SESSIONS.filter(s => s.type === 'scheduled');
  const completedCount = MOCK_SESSIONS.filter(s => s.completed).length;

  return (
    <div className="page-container max-w-6xl">
      <div className="page-header mb-10">
        <div>
          <h1 className="page-title">Study Planner</h1>
          <p className="page-description">Personalized study sessions based on your courses and upcoming deadlines.</p>
        </div>
        <Button variant="gold" onClick={() => {}}>
          <span className="flex items-center gap-2">
            <ArrowRight className="w-4 h-4" />
            Regenerate Plan
          </span>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5 mb-10">
        <Card className="p-6">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">Total Sessions</p>
          <p className="font-serif text-2xl font-bold text-ink">{MOCK_SESSIONS.length}</p>
        </Card>
        <Card className="p-6">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">AI Recommendations</p>
          <p className="font-serif text-2xl font-bold text-ink">{aiSessions.length}</p>
        </Card>
        <Card className="p-6">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">Scheduled</p>
          <p className="font-serif text-2xl font-bold text-ink">{scheduledSessions.length}</p>
        </Card>
        <Card className="p-6">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">Completed</p>
          <p className="font-serif text-2xl font-bold text-ink">{completedCount}</p>
        </Card>
      </div>

      <div className="section-header mb-6">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-terra-500" />
          <span className="font-serif font-bold text-lg text-ink">This Week</span>
        </div>
        <p className="text-body-sm text-mute">AI-generated recommendations are marked with a sparkle.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {DAYS.map((day, idx) => {
          const daySessions = MOCK_SESSIONS.filter(s => s.day === day);
          const isToday = idx === todayIndex;
          return (
            <section key={day} className={'card p-5 min-h-[200px]' + (isToday ? 'border-terra-500 shadow-md' : '') + ''}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className={'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold' + (isToday ? 'bg-forest-700 text-white' : 'bg-forest-50 text-forest-600') + ''}>
                    {idx + 1}
                  </div>
                  <h3 className={'font-serif font-bold text-lg' + (isToday ? 'text-terra-700' : 'text-ink') + ''}>{day}</h3>
                </div>
                {isToday && <Badge variant="terra" className="text-[10px]">Today</Badge>}
              </div>
              {daySessions.length === 0 ? (
                <p className="text-sm text-forest-300 italic">No sessions planned</p>
              ) : (
                <div className="space-y-3">
                  {daySessions.map((session) => (
                    <div key={session.id} className={'p-3 rounded-xl border flex items-start gap-3' + (session.completed ? 'border-success-light/50 bg-success-light/30' : 'border-border bg-white') + ''}>
                      <div className={'flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5' + (session.completed ? 'bg-success-dark text-white' : session.type === 'ai' ? 'bg-terra-50 text-terra-700' : 'bg-forest-50 text-forest-600') + ''}>
                        {session.completed ? <CheckCircle2 className="w-3 h-3" /> : session.type === 'ai' ? '✨' : <Clock className="w-3 h-3" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-ink leading-tight">{session.topic}</p>
                        <p className="text-[10px] text-mute flex items-center gap-1 mt-1">
                          {session.course} &bull; {session.time}
                          {session.type === 'ai' && <span className="text-forest-600 font-semibold">AI</span>}
                        </p>
                      </div>
                      {!session.completed && (
                        <button className="text-forest-500 hover:text-forest-700 text-xs font-medium p-1.5 rounded hover:bg-forest-50 transition-colors">
                          Mark done
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="mt-10">
        <div className="section-header mb-5">
          <h3 className="font-serif font-bold text-lg text-ink">AI Recommendations</h3>
        </div>
        <div className="space-y-3">
          {aiSessions.filter(s => !s.completed).map((session) => (
            <div key={session.id} className="card-outline p-4 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-terra-100 flex items-center justify-center text-terra-600 font-bold text-xs shrink-0">
                ✨
              </div>
              <div className="flex-1">
                <p className="font-medium text-ink">{session.topic}</p>
                <p className="text-body-xs text-mute">{session.course} &bull; {session.day}, {session.time}</p>
                <p className="text-[11px] text-mute mt-1">Recommended based on your upcoming deadlines.</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => {}}>
                <CheckCircle2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
