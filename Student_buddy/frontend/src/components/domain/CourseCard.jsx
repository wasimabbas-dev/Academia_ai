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
      <Link to={`/courses/${course._id}`} className="group/link block px-5 pb-5 pt-2">
      <div className="flex justify-between items-start gap-2 mb-3">
        <span className="text-xs text-mute">{course.materialCount || 0} study materials</span>
        <ArrowUpRight className="h-4 w-4 text-mute transition group-hover/link:text-forest-700" />
      </div>
      <h3 className="text-lg font-semibold text-ink transition-colors group-hover/link:text-forest-700">
        {course.title}
      </h3>
      {course.instructor && (
        <p className="text-body-sm text-mute mt-1 mb-3">
          Instructor: {course.instructor}
        </p>
      )}
      <div className="text-body-xs text-mute mt-3">
        Created {formatDate(course.createdAt)}
      </div>
      </Link>
    </article>
  );
}
