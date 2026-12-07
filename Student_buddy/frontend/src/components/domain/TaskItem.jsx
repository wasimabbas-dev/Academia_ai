import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { CheckCircle2, RotateCcw, Trash2 } from 'lucide-react';
import { formatDate } from '../../lib/format';

const typeColors = {
  assignment: 'bg-forest-50 text-forest-700',
  quiz: 'bg-terra-100 text-terra-700',
  exam: 'bg-warning-light text-warning-text',
};
const statusColors = {
  pending: 'bg-warning-light text-warning-text',
  completed: 'bg-success-light text-success-text',
};

export default function TaskItem({ task, onUpdate, onDelete }) {
  const courseTitle = typeof task.course === 'object' ? task.course.title : task.course || '—';
  return (
    <div className="card-interactive flex items-center justify-between">
      <div>
        <h4 className="font-bold text-ink">{task.title}</h4>
        <p className="text-body-xs text-mute">{courseTitle} • {formatDate(task.dueDate)}</p>
      </div>
      <div className="flex items-center gap-2 flex-wrap justify-end">
        <Badge variant="default" className={typeColors[task.type] || ''}>
          {task.type}
        </Badge>
        <Badge variant={task.status === 'completed' ? 'success' : 'warning'}>
          {task.status}
        </Badge>
        <Button
          variant="ghost"
          onClick={() => onUpdate?.(task, { status: task.status === 'completed' ? 'pending' : 'completed' })}
          title={task.status === 'completed' ? 'Mark pending' : 'Mark completed'}
        >
          {task.status === 'completed' ? <RotateCcw className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
        </Button>
        {onDelete && (
          <Button variant="ghost" onClick={() => onDelete(task)} title="Delete task">
            <Trash2 className="w-4 h-4 text-error-dark" />
          </Button>
        )}
      </div>
    </div>
  );
}