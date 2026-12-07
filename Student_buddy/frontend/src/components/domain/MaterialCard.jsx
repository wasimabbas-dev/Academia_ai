import { Badge } from '../ui/Badge';
import { FileText, Calendar, Layers } from 'lucide-react';
import { formatDate } from '../../lib/format';

export default function MaterialCard({ material }) {
  const courseName = typeof material.course === 'object'
    ? (material.course.title || material.course.code || 'Course')
    : 'Course';
  return (
    <div className="card-interactive">
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-error-light text-error-dark flex items-center justify-center shrink-0">
          <FileText className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <h4 className="font-bold text-ink truncate" title={material.fileName}>{material.fileName}</h4>
          <p className="text-body-xs text-mute mt-1">{courseName}</p>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between gap-2">
        <div className="space-y-1">
          <p className="text-body-xs text-mute flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatDate(material.createdAt)}</p>
          <p className="text-body-xs text-mute flex items-center gap-1"><Layers className="w-3.5 h-3.5" />{material.chunkCount || 0} chunks{material.pageCount ? ` • ${material.pageCount} pages` : ''}</p>
        </div>
        <Badge variant="info">Processed</Badge>
      </div>
    </div>
  );
}