import { useState } from 'react';
import { Clock, CheckCircle2, RefreshCw } from 'lucide-react';
import { Card, Button, Badge, ProgressBar } from '../components/ui';

const DUE_TOPICS = [
  { id: 1, topic: 'Photosynthesis', course: 'Biology 101', lastReviewed: '3 days ago', nextReview: 'Today', difficulty: 'medium', confidence: 65 },
  { id: 2, topic: "Newton's Laws", course: 'Physics 201', lastReviewed: '5 days ago', nextReview: 'Today', difficulty: 'hard', confidence: 40 },
  { id: 3, topic: 'Calculus Derivatives', course: 'Math 301', lastReviewed: '1 week ago', nextReview: 'Tomorrow', difficulty: 'hard', confidence: 55 },
];

export default function RevisionCenter() {
  const [mode, setMode] = useState('due');
  return (
    <div className="page-container max-w-5xl">
      <div className="page-header mb-10">
        <div>
          <h1 className="page-title">Revision Center</h1>
          <p className="page-description">Spaced repetition to strengthen topics you need to review.</p>
        </div>
        <Button variant="ghost" onClick={() => {}}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh Schedule
        </Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5 mb-10">
        <Card className="p-6">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">Due Today</p>
          <p className="font-serif text-2xl font-bold text-ink">{DUE_TOPICS.filter(t => t.nextReview === 'Today').length}</p>
        </Card>
        <Card className="p-6">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">Upcoming</p>
          <p className="font-serif text-2xl font-bold text-ink">{DUE_TOPICS.filter(t => t.nextReview !== 'Today').length}</p>
        </Card>
        <Card className="p-6">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">Reviewed</p>
          <p className="font-serif text-2xl font-bold text-ink">2</p>
        </Card>
        <Card className="p-6">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">Avg. Recall</p>
          <p className="font-serif text-2xl font-bold text-ink">78%</p>
        </Card>
      </div>

      <div className="section-header mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-terra-500" />
          <span className="font-serif font-bold text-lg text-ink">Due for Revision</span>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setMode('due')} className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${mode === 'due' ? 'bg-terra-100 text-terra-700' : 'text-mute hover:bg-forest-50'}`}>Due</button>
          <button onClick={() => setMode('reviewed')} className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${mode === 'reviewed' ? 'bg-forest-50 text-forest-700' : 'text-mute hover:bg-forest-50'}`}>Reviewed</button>
        </div>
      </div>

      {mode === 'due' ? (
        <div className="space-y-3">
          {DUE_TOPICS.map((topic) => (
            <div key={topic.id} className="card p-4 flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant={topic.difficulty === 'hard' ? 'error' : topic.difficulty === 'medium' ? 'warning' : 'default'} className="text-[10px] px-2 py-0.5">
                    {topic.difficulty}
                  </Badge>
                  <Badge variant="terra" className="text-[10px] px-2 py-0.5">
                    {topic.course}
                  </Badge>
                </div>
                <h3 className="font-bold text-ink">{topic.topic}</h3>
                <p className="text-body-sm text-mute">
                  Last reviewed {topic.lastReviewed} &bull; Next review {topic.nextReview}
                </p>
                <div className="mt-3">
                  <div className="flex justify-between text-[10px] font-semibold text-mute mb-1">
                    <span>Confidence</span>
                    <span>{topic.confidence}%</span>
                  </div>
                  <ProgressBar percentage={topic.confidence} />
                </div>
              </div>
              <div className="flex items-end gap-3">
                <span className={`text-[10px] font-bold px-2 py-1 rounded ${topic.confidence < 50 ? 'bg-error-light text-error-dark' : 'bg-success-light text-success-dark'}`}>
                  {topic.confidence < 50 ? 'Needs work' : 'On track'}
                </span>
                <Button variant="ghost" size="sm" onClick={() => {}}>
                  <CheckCircle2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="card p-4 flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="success" className="text-[10px] px-2 py-0.5">Reviewed</Badge>
                <Badge variant="terra" className="text-[10px] px-2 py-0.5">Biology 101</Badge>
              </div>
              <h3 className="font-bold text-ink">Cell Structure</h3>
              <p className="text-body-sm text-mute">Reviewed 2 days ago</p>
              <div className="mt-3">
                <div className="flex justify-between text-[10px] font-semibold text-mute mb-1">
                  <span>Score</span>
                  <span>85%</span>
                </div>
                <ProgressBar percentage={85} className="progress-bar-success" />
              </div>
            </div>
            <span className="text-[10px] font-bold text-success-dark">Mastered</span>
          </div>
          <div className="card p-4 flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="success" className="text-[10px] px-2 py-0.5">Reviewed</Badge>
                <Badge variant="terra" className="text-[10px] px-2 py-0.5">Chemistry 101</Badge>
              </div>
              <h3 className="font-bold text-ink">Periodic Table</h3>
              <p className="text-body-sm text-mute">Reviewed 4 days ago</p>
              <div className="mt-3">
                <div className="flex justify-between text-[10px] font-semibold text-mute mb-1">
                  <span>Score</span>
                  <span>72%</span>
                </div>
                <ProgressBar percentage={72} />
              </div>
            </div>
            <span className="text-[10px] font-bold text-warning-dark">Needs review</span>
          </div>
        </div>
      )}
    </div>
  );
}
