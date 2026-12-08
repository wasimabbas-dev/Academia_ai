import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { CheckCircle2, RotateCcw, Trash2 } from 'lucide-react';
import { formatDate } from '../../lib/format';

const typeVariants = {
  assignment: 'default',
  quiz: 'terra',
  exam: 'warning',
};

export default function TaskItem({ task, onUpdate, onDelete }) {
  const courseTitle =
    typeof task.course === 'object' ? task.course.title : task.course || '—';
  const isCompleted = task.status === 'completed';

  return (
    <div className="card-interactive flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="min-w-0">
        <h4
          className={`font-bold truncate ${
            isCompleted ? 'text-mute line-through' : 'text-ink'
          }`}
        >
          {task.title}
        </h4>
        <p className="text-body-xs text-mute mt-0.5">
          {courseTitle} • {formatDate(task.dueDate)}
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap justify-end shrink-0">
        <Badge variant={typeVariants[task.type] || 'default'}>
          {task.type}
        </Badge>
        <Badge variant={isCompleted ? 'success' : 'warning'}>
          {task.status}
        </Badge>
        <Button
          variant="ghost"
          onClick={() =>
            onUpdate?.(task, {
              status: isCompleted ? 'pending' : 'completed',
            })
          }
          title={isCompleted ? 'Mark pending' : 'Mark completed'}
          aria-label={
            isCompleted ? 'Mark task as pending' : 'Mark task as completed'
          }
        >
          {isCompleted ? (
            <RotateCcw className="w-4 h-4" />
          ) : (
            <CheckCircle2 className="w-4 h-4" />
          )}
        </Button>
        {onDelete && (
          <Button
            variant="ghost"
            onClick={() => onDelete(task)}
            title="Delete task"
            aria-label="Delete task"
          >
            <Trash2 className="w-4 h-4 text-error-dark" />
          </Button>
        )}
      </div>
    </div>
  );
}