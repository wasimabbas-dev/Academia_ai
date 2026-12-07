import { Link } from 'react-router-dom';
import { Badge } from '../ui/Badge';

export default function QuizCard({ quiz }) {
  const statusVariant =
    quiz.status === 'completed' ? 'success' :
    quiz.status === 'generating' ? 'warning' :
    quiz.status === 'failed' ? 'error' : 'default';

  const statusLabel =
    quiz.status === 'generating' ? 'Generating…' :
    quiz.status === 'failed' ? 'Failed' :
    quiz.status === 'completed' ? 'Completed' : 'Ready';

  const questionCount = Array.isArray(quiz.questions) ? quiz.questions.length : 0;

  return (
    <Link to={`/quizzes/${quiz._id}/attempt`} className="card-interactive">
      <h3 className="text-lg font-bold text-ink">{quiz.title}</h3>
      <p className="text-body-sm text-mute mb-3">
        {quiz.course && typeof quiz.course === 'object'
          ? quiz.course.title || quiz.course.code
          : 'Course'}
      </p>
      <div className="flex items-center justify-between">
        <Badge variant={statusVariant}>{statusLabel}</Badge>
        <div className="flex items-center gap-2">
          {quiz.status === 'generating' ? (
            <span className="text-body-sm text-mute animate-pulse">Generating…</span>
          ) : quiz.status === 'failed' ? null : (
            <>
              {questionCount > 0 && (
                <span className="text-body-sm text-mute">{questionCount} questions</span>
              )}
              {quiz.status === 'completed' && quiz.score !== undefined && (
                <span className="text-body-sm font-bold text-ink">{quiz.score}%</span>
              )}
            </>
          )}
        </div>
      </div>
    </Link>
  );
}