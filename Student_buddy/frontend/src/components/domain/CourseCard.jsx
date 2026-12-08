import { Link } from 'react-router-dom';
import { formatDate } from '../../lib/format';
import { Badge } from '../ui/Badge';

export default function CourseCard({ course }) {
  return (
    <Link
      to={`/courses/${course._id}`}
      className="card-interactive group block"
    >
      <div className="flex justify-between items-start gap-2 mb-3">
        <Badge variant="terra">{course.code || '—'}</Badge>
        <Badge variant="success">{course.materialCount || 0} materials</Badge>
      </div>
      <h3 className="text-lg font-bold text-ink group-hover:text-terra-600 transition-colors">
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
  );
}