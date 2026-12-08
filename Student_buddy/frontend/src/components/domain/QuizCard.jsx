import { Link } from 'react-router-dom';
import { Badge } from '../ui/Badge';

export default function QuizCard({ quiz }) {
  const statusVariant =
    quiz.status === 'completed'
      ? 'success'
      : quiz.status === 'generating'
      ? 'warning'
      : quiz.status === 'failed'
      ? 'error'
      : 'default';

  const statusLabel =
    quiz.status === 'generating'
      ? 'Generating…'
      : quiz.status === 'failed'
      ? 'Failed'
      : quiz.status === 'completed'
      ? 'Completed'
      : 'Ready';

  const questionCount = Array.isArray(quiz.questions)
    ? quiz.questions.length
    : 0;

  return (
    <Link
      to={`/quizzes/${quiz._id}/attempt`}
      className="card-interactive group block"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <h3 className="text-lg font-bold text-ink group-hover:text-terra-600 transition-colors leading-snug">
          {quiz.title}
        </h3>
        <Badge variant={statusVariant} className="shrink-0">
          {statusLabel}
        </Badge>
      </div>

      <p className="text-body-sm text-mute mb-4">
        {quiz.course && typeof quiz.course === 'object'
          ? quiz.course.title || quiz.course.code
          : 'Course'}
      </p>

      <div className="flex items-center justify-between pt-3 border-t border-border">
        <span className="text-body-sm text-mute">
          {questionCount > 0
            ? `${questionCount} questions`
            : 'No questions yet'}
        </span>
        {quiz.status === 'completed' && quiz.score !== undefined && (
          <span className="text-body-sm font-bold text-ink">
            {quiz.score}%
          </span>
        )}
      </div>
    </Link>
  );
}