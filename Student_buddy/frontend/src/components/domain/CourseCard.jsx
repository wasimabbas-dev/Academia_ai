import { Link } from 'react-router-dom';
import { formatDate } from '../../lib/format';
import { Badge } from '../ui/Badge';
import { ArrowUpRight, Pencil, Trash2 } from 'lucide-react';

export default function CourseCard({ course, onEdit, onDelete }) {
  return (
    <article className="card group !p-0 overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between gap-2 px-5 pt-5">
        <Badge variant="terra">{course.code || 'COURSE'}</Badge>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => onEdit?.(course)} className="rounded-lg p-2 text-mute hover:bg-forest-50 hover:text-ink" aria-label={`Edit ${course.title}`}><Pencil className="h-4 w-4" /></button>
          <button type="button" onClick={() => onDelete?.(course)} className="rounded-lg p-2 text-mute hover:bg-error-light hover:text-error-dark" aria-label={`Delete ${course.title}`}><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>
      <Link to={`/courses/${course._id}`} className="group/link block px-5 pb-0 pt-2">
      <div className="mb-2 text-xs text-mute">{course.materialCount || 0} study materials</div>
      <h3 className="text-lg font-semibold text-ink transition-colors group-hover/link:text-forest-700">
        {course.title}
      </h3>
      {course.instructor && (
        <p className="text-sm text-mute mt-1 mb-4">
          Instructor: {course.instructor}
        </p>
      )}
      <div className="mb-3 text-xs text-mute">Created {formatDate(course.createdAt)}</div>
      <div className="-mx-5 flex min-h-12 items-center justify-between border-t border-border px-5 text-sm font-medium text-blue-800 transition group-hover/link:bg-blue-50 group-hover/link:text-blue-900"><span>Open this course</span><ArrowUpRight className="h-5 w-5 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" /></div>
      </Link>
    </article>
  );
}
