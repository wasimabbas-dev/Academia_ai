import { Badge } from '../ui/Badge';
import { FileText, Calendar, Layers, Eye, Trash2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { formatDate } from '../../lib/format';

export default function MaterialCard({ material, onOpen, onDelete, opening = false }) {
  const courseName =
    typeof material.course === 'object'
      ? material.course.title || material.course.code || 'Course'
      : 'Course';

  return (
    <article className="card-interactive">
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
      <div className="mt-4 flex gap-2">
        <Button type="button" variant="secondary" onClick={() => onOpen?.(material)} disabled={opening} className="flex-1">
          {opening ? <span className="w-4 h-4 mr-2 rounded-full border-2 border-current border-t-transparent animate-spin" /> : <Eye className="w-4 h-4 mr-2" />}
          Open material
        </Button>
        <button type="button" onClick={() => onDelete?.(material)} aria-label={'Delete ' + material.fileName} className="rounded-xl border border-border p-2.5 text-mute hover:bg-error-light hover:text-error-dark"><Trash2 className="h-4 w-4" /></button>
      </div>
    </article>
  );
}
