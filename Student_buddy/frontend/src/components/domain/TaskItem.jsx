import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { CheckCircle2, RotateCcw, Trash2 } from 'lucide-react';
import { formatDate } from '../../lib/format';

const typeVariants = { assignment: 'default', quiz: 'terra', exam: 'warning' };

export default function TaskItem({ task, onUpdate, onDelete, layout = 'list' }) {
  const courseTitle = typeof task.course === 'object' ? task.course.title : task.course || '—';
  const typeLabel = String(task.type || '').toLowerCase();
  const titleRepeatsType = String(task.title || '').trim().toLowerCase().replace(/\s+/g, ' ') === typeLabel;
  const isCompleted = task.status === 'completed';
  const dueDate = new Date(task.dueDate);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const isOverdue = !isCompleted && !Number.isNaN(dueDate.getTime()) && dueDate < today;

  return (
    <article className={'flex min-w-0 flex-col border border-border bg-[var(--surface)] p-4 sm:p-5 ' + (layout === 'grid' ? 'h-full rounded-xl shadow-sm' : 'rounded-lg')}>
      <div className="flex min-w-0 items-start gap-3">
        <span className={'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ' + (isCompleted ? 'bg-emerald-50 text-emerald-700' : 'bg-[var(--background)] text-blue-700')}><CheckCircle2 className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2"><h4 className={'min-w-0 break-words text-sm font-semibold leading-5 sm:text-base ' + (isCompleted ? 'text-mute line-through' : 'text-ink')}>{task.title}</h4><Badge variant={isCompleted ? 'success' : 'warning'} className="shrink-0">{isCompleted ? 'Completed' : 'Pending'}</Badge></div>
          <p className="mt-1.5 break-words text-xs leading-5 text-mute">{courseTitle}<span className="px-1">·</span>Due <span className={'font-semibold ' + (isOverdue ? 'text-error-dark' : 'text-ink')}>{formatDate(task.dueDate)}{isOverdue ? ' · Overdue' : ''}</span></p>
          {!titleRepeatsType && <div className="mt-2"><Badge variant={typeVariants[task.type] || 'default'} className="!px-2.5 !py-1 text-xs">{task.type}</Badge></div>}
        </div>
      </div>
      <div className="mt-auto flex items-center justify-end gap-2 border-t border-border pt-3 sm:mt-3">
        <Button variant="secondary" className="!min-h-10 !px-3 !py-2 text-xs" onClick={() => onUpdate?.(task, { status: isCompleted ? 'pending' : 'completed' })} title={isCompleted ? 'Mark pending' : 'Mark completed'} aria-label={isCompleted ? 'Mark task as pending' : 'Mark task as completed'}>{isCompleted ? <RotateCcw className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}<span className="ml-1.5">{isCompleted ? 'Undo' : 'Complete'}</span></Button>
        {onDelete && <button type="button" onClick={() => onDelete(task)} title="Delete task" aria-label="Delete task" className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 transition hover:bg-error-light hover:text-error-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error-dark"><Trash2 className="h-5 w-5 text-error-dark" /></button>}
      </div>
    </article>
  );
}
