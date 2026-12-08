import { useState } from 'react';
import { Clock, CheckCircle2, RefreshCw, BookOpen } from 'lucide-react';
import { Card, Button, Badge, ProgressBar } from '../components/ui';

const DUE_TOPICS = [
  {
    id: 1,
    topic: 'Photosynthesis',
    course: 'Biology 101',
    lastReviewed: '3 days ago',
    nextReview: 'Today',
    difficulty: 'medium',
    confidence: 65,
  },
  {
    id: 2,
    topic: "Newton's Laws",
    course: 'Physics 201',
    lastReviewed: '5 days ago',
    nextReview: 'Today',
    difficulty: 'hard',
    confidence: 40,
  },
  {
    id: 3,
    topic: 'Calculus Derivatives',
    course: 'Math 301',
    lastReviewed: '1 week ago',
    nextReview: 'Tomorrow',
    difficulty: 'hard',
    confidence: 55,
  },
];

const difficultyVariant = (d) =>
  d === 'hard' ? 'error' : d === 'medium' ? 'warning' : 'default';

export default function RevisionCenter() {
  const [mode, setMode] = useState('due');

  return (
    <div className="page-container max-w-5xl">
      <div className="page-header mb-8">
        <div>
          <h1 className="page-title">Revision Center</h1>
          <p className="page-description">
            Spaced repetition to strengthen topics you need to review.
          </p>
        </div>
        <Button variant="secondary" onClick={() => {}}>
          <span className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh Schedule
          </span>
        </Button>
      </div>

      <div className="stats-grid mb-8">
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
              Due Today
            </p>
            <p className="font-serif text-2xl font-bold text-ink mt-1">
              {DUE_TOPICS.filter((t) => t.nextReview === 'Today').length}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-error-light text-error-dark flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
              Upcoming
            </p>
            <p className="font-serif text-2xl font-bold text-ink mt-1">
              {DUE_TOPICS.filter((t) => t.nextReview !== 'Today').length}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-warning-light text-warning-text flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
              Reviewed
            </p>
            <p className="font-serif text-2xl font-bold text-ink mt-1">2</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-success-light text-success-text flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
              Avg. Recall
            </p>
            <p className="font-serif text-2xl font-bold text-ink mt-1">78%</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-700 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-forest-700" />
          <h2 className="font-serif font-bold text-lg text-ink">
            Due for Revision
          </h2>
        </div>
        <div className="inline-flex p-1 gap-1 rounded-xl bg-white border border-border shadow-sm">
          <button
            type="button"
            onClick={() => setMode('due')}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              mode === 'due'
                ? 'bg-forest-700 text-white shadow-sm'
                : 'text-mute hover:text-ink hover:bg-forest-50'
            }`}
          >
            Due
          </button>
          <button
            type="button"
            onClick={() => setMode('reviewed')}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              mode === 'reviewed'
                ? 'bg-forest-700 text-white shadow-sm'
                : 'text-mute hover:text-ink hover:bg-forest-50'
            }`}
          >
            Reviewed
          </button>
        </div>
      </div>

      {mode === 'due' ? (
        <div className="space-y-3">
          {DUE_TOPICS.map((topic) => (
            <div key={topic.id} className="card !p-4 sm:!p-5">
              <div className="flex items-start justify-between gap-4 flex-col sm:flex-row">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <Badge variant={difficultyVariant(topic.difficulty)}>
                      {topic.difficulty}
                    </Badge>
                    <Badge variant="terra">{topic.course}</Badge>
                  </div>
                  <h3 className="font-bold text-ink">{topic.topic}</h3>
                  <p className="text-[12px] text-mute mt-1">
                    Last reviewed {topic.lastReviewed} • Next review{' '}
                    {topic.nextReview}
                  </p>
                  <div className="mt-3">
                    <div className="flex justify-between text-[10px] font-semibold text-mute mb-1.5">
                      <span>Confidence</span>
                      <span className="text-ink">{topic.confidence}%</span>
                    </div>
                    <ProgressBar percentage={topic.confidence} />
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto sm:pt-1">
                  <span
                    className={`text-[10px] font-bold px-2 py-1 rounded-full ${
                      topic.confidence < 50
                        ? 'bg-error-light text-error-text'
                        : 'bg-success-light text-success-text'
                    }`}
                  >
                    {topic.confidence < 50 ? 'Needs work' : 'On track'}
                  </span>
                  <Button
                    variant="ghost"
                    onClick={() => {}}
                    aria-label={`Mark ${topic.topic} as reviewed`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="card !p-4 sm:!p-5">
            <div className="flex items-start justify-between gap-4 flex-col sm:flex-row">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <Badge variant="success">Reviewed</Badge>
                  <Badge variant="terra">Biology 101</Badge>
                </div>
                <h3 className="font-bold text-ink">Cell Structure</h3>
                <p className="text-[12px] text-mute mt-1">
                  Reviewed 2 days ago
                </p>
                <div className="mt-3">
                  <div className="flex justify-between text-[10px] font-semibold text-mute mb-1.5">
                    <span>Score</span>
                    <span className="text-ink">85%</span>
                  </div>
                  <ProgressBar
                    percentage={85}
                    className="progress-bar-success"
                  />
                </div>
              </div>
              <span className="text-[10px] font-bold text-success-text self-end sm:self-start shrink-0">
                Mastered
              </span>
            </div>
          </div>

          <div className="card !p-4 sm:!p-5">
            <div className="flex items-start justify-between gap-4 flex-col sm:flex-row">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <Badge variant="success">Reviewed</Badge>
                  <Badge variant="terra">Chemistry 101</Badge>
                </div>
                <h3 className="font-bold text-ink">Periodic Table</h3>
                <p className="text-[12px] text-mute mt-1">
                  Reviewed 4 days ago
                </p>
                <div className="mt-3">
                  <div className="flex justify-between text-[10px] font-semibold text-mute mb-1.5">
                    <span>Score</span>
                    <span className="text-ink">72%</span>
                  </div>
                  <ProgressBar percentage={72} />
                </div>
              </div>
              <span className="text-[10px] font-bold text-warning-text self-end sm:self-start shrink-0">
                Needs review
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}