import { useState } from 'react';
import { Book, FileText, CheckCircle2, Clock } from 'lucide-react';
import { Card, Button, Badge, ProgressBar } from '../components/ui';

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

export default function Syllabus() {
  const [view, setView] = useState('units');

  return (
    <div className="page-container max-w-5xl">
      <div className="page-header mb-10">
        <div>
          <h1 className="page-title">Syllabus</h1>
          <p className="page-description">Track your course units, topics, and learning progress.</p>
        </div>
        <Button variant="ghost" onClick={() => {}}>
          <FileText className="w-4 h-4 mr-2" />
          Export Syllabus
        </Button>
      </div>

      <div className="flex gap-2 mb-8">
        {['units', 'topics'].map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={'px-3 py-2 rounded-lg text-xs font-medium transition-colors border ' + (view === v ? 'bg-terra-100 text-terra-700 border-terra-200' : 'border-transparent text-mute hover:bg-forest-50')}
          >
            {v.charAt(0).toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>

      <div className="space-y-5">
        {UNITS.map((unit) => {
          const pct = Math.round((unit.completed / unit.topics) * 100);
          return (
            <Card key={unit.id} className="p-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={unit.status === 'completed' ? 'success' : unit.status === 'in-progress' ? 'warning' : 'default'} className="text-[10px] px-2 py-0.5">
                      {unit.status}
                    </Badge>
                    <Badge variant="terra" className="text-[10px] px-2 py-0.5">{unit.course}</Badge>
                  </div>
                  <h3 className="font-bold text-ink">{unit.title}</h3>
                  <p className="text-body-sm text-mute">
                    {unit.topics} topics &bull; {unit.materials} materials
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-ink">{pct}%</p>
                  <p className="text-[10px] text-mute">complete</p>
                </div>
              </div>
              <div className="w-full bg-forest-50 rounded-full h-2 overflow-hidden mb-3">
                <div className={'h-full rounded-full transition-all duration-700 ' + (unit.status === 'completed' ? 'bg-success-dark' : unit.status === 'in-progress' ? 'bg-terra-500' : 'bg-forest-200')} style={{ width: pct + '%' }} />
              </div>
              <div className="flex items-center justify-between text-[10px] font-semibold text-mute">
                <span>{unit.completed} of {unit.topics} topics completed</span>
                <Button variant="ghost" size="sm" onClick={() => {}}>
                  <Clock className="w-3 h-3 mr-1" />
                  View topics
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}