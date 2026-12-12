import { Link } from 'react-router-dom';
import { ArrowUpRight, Trash2 } from 'lucide-react';
import { Badge } from '../ui/Badge';

export default function QuizCard({ quiz, onDelete }) {
  const statusVariant = quiz.status === 'completed' ? 'success' : quiz.status === 'generating' ? 'warning' : quiz.status === 'failed' ? 'error' : 'default';
  const statusLabel = quiz.status === 'generating' ? 'Generating' : quiz.status === 'failed' ? 'Failed' : quiz.status === 'completed' ? 'Completed' : 'Ready';
  const questionCount = Array.isArray(quiz.questions) ? quiz.questions.length : 0;
  const link = quiz.status === 'completed' ? `/quizzes/${quiz._id}/results` : `/quizzes/${quiz._id}/attempt`;

  return (
    <article className="group rounded-2xl border border-border bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-forest-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-mute truncate mb-1">{quiz.course?.title || quiz.course?.code || 'Course'}</p>
          <h3 className="text-base font-semibold text-ink leading-snug truncate" title={quiz.title}>{quiz.title}</h3>
        </div>
        <Badge variant={statusVariant} className="shrink-0">{statusLabel}</Badge>
      </div>
      <div className="mt-5 pt-4 border-t border-border flex items-center justify-between gap-3">
        <span className="text-sm text-mute">{questionCount ? `${questionCount} questions` : 'No questions yet'}{quiz.status === 'completed' ? ` · ${quiz.score ?? 0}%` : ''}</span>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => onDelete?.(quiz)} aria-label={`Delete ${quiz.title}`} title="Delete quiz" className="rounded-lg p-2 text-mute hover:bg-error-light hover:text-error-dark focus:outline-none focus:ring-2 focus:ring-error-dark"><Trash2 className="w-4 h-4" /></button>
          <Link to={link} aria-label={quiz.status === 'completed' ? `View ${quiz.title} results` : `Open ${quiz.title}`} className="inline-flex items-center gap-1 rounded-lg bg-forest-50 px-3 py-2 text-sm font-medium text-forest-700 hover:bg-forest-100">
            {quiz.status === 'completed' ? 'Review' : 'Open'}<ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
