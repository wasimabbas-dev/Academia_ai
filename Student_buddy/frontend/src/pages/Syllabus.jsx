import { useState } from 'react';
import { Book, FileText, CheckCircle2, Clock, Download } from 'lucide-react';
import { Card, Button, Badge } from '../components/ui';

const UNITS = [
  {
    id: 1,
    title: 'Introduction to Data Structures',
    course: 'CS 301',
    topics: 5,
    completed: 3,
    materials: 2,
    status: 'in-progress',
  },
  {
    id: 2,
    title: 'Sorting & Searching Algorithms',
    course: 'CS 301',
    topics: 6,
    completed: 1,
    materials: 3,
    status: 'pending',
  },
  {
    id: 3,
    title: 'Trees & Graphs',
    course: 'CS 301',
    topics: 4,
    completed: 0,
    materials: 1,
    status: 'pending',
  },
  {
    id: 4,
    title: 'Cell Biology Fundamentals',
    course: 'Biology 101',
    topics: 7,
    completed: 7,
    materials: 4,
    status: 'completed',
  },
];

const statusVariant = (status) =>
  status === 'completed'
    ? 'success'
    : status === 'in-progress'
    ? 'warning'
    : 'default';

export default function Syllabus() {
  const [view, setView] = useState('units');

  const totalUnits = UNITS.length;
  const completedUnits = UNITS.filter((u) => u.status === 'completed').length;
  const inProgressUnits = UNITS.filter((u) => u.status === 'in-progress').length;

  return (
    <div className="page-container max-w-5xl">
      <div className="page-header mb-8">
        <div>
          <h1 className="page-title">Syllabus</h1>
          <p className="page-description">
            Track your course units, topics, and learning progress.
          </p>
        </div>
        <Button variant="secondary" onClick={() => {}}>
          <span className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Syllabus
          </span>
        </Button>
      </div>

      {/* Progress summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
              Total Units
            </p>
            <p className="font-serif text-2xl font-bold text-ink mt-1">
              {totalUnits}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-700 flex items-center justify-center">
            <Book className="w-5 h-5" />
          </div>
        </div>
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
              In Progress
            </p>
            <p className="font-serif text-2xl font-bold text-ink mt-1">
              {inProgressUnits}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-warning-light text-warning-text flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
              Completed
            </p>
            <p className="font-serif text-2xl font-bold text-ink mt-1">
              {completedUnits}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-success-light text-success-text flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* View toggle */}
      <div className="inline-flex gap-1 p-1 mb-6 rounded-xl bg-white border border-border shadow-sm">
        {['units', 'topics'].map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={
              'px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ' +
              (view === v
                ? 'bg-forest-700 text-white shadow-sm'
                : 'text-mute hover:text-ink hover:bg-forest-50')
            }
          >
            {v.charAt(0).toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {UNITS.map((unit) => {
          const pct = Math.round((unit.completed / unit.topics) * 100);
          return (
            <Card key={unit.id} className="!p-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <Badge variant={statusVariant(unit.status)}>
                      {unit.status}
                    </Badge>
                    <Badge variant="terra">{unit.course}</Badge>
                  </div>
                  <h3 className="font-bold text-ink truncate">{unit.title}</h3>
                  <p className="text-body-sm text-mute mt-0.5">
                    {unit.topics} topics &bull; {unit.materials} materials
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-serif font-bold text-ink text-xl">
                    {pct}%
                  </p>
                  <p className="text-[10px] text-mute">complete</p>
                </div>
              </div>

              <div className="w-full bg-forest-50 rounded-full h-2 overflow-hidden mb-3">
                <div
                  className={
                    'h-full rounded-full transition-all duration-700 ' +
                    (unit.status === 'completed'
                      ? 'bg-success-dark'
                      : unit.status === 'in-progress'
                      ? 'bg-terra-500'
                      : 'bg-forest-200')
                  }
                  style={{ width: pct + '%' }}
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-medium text-mute">
                  {unit.completed} of {unit.topics} topics completed
                </span>
                <Button variant="ghost" size="sm" onClick={() => {}}>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    View topics
                  </span>
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}