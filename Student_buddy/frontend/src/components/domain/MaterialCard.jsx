import { Badge } from '../ui/Badge';
import { FileText, Calendar, Layers } from 'lucide-react';
import { formatDate } from '../../lib/format';

export default function MaterialCard({ material }) {
  const courseName =
    typeof material.course === 'object'
      ? material.course.title || material.course.code || 'Course'
      : 'Course';

  return (
    <div className="card-interactive">
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300 flex items-center justify-center shrink-0">
          <FileText className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h4
            className="font-bold text-ink truncate"
            title={material.fileName}
          >
            {material.fileName}
          </h4>
          <p className="text-body-xs text-mute mt-1">{courseName}</p>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-border flex items-center justify-between gap-2">
        <div className="space-y-1 min-w-0">
          <p className="text-body-xs text-mute flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{formatDate(material.createdAt)}</span>
          </p>
          <p className="text-body-xs text-mute flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {material.chunkCount || 0} chunks
              {material.pageCount ? ` • ${material.pageCount} pages` : ''}
            </span>
          </p>
        </div>
        <Badge variant="success">Processed</Badge>
      </div>
    </div>
  );
}