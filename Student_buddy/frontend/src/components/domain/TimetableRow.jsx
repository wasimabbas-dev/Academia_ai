import { Badge } from '../ui/Badge';
import { MapPin } from 'lucide-react';

export default function TimetableRow({ entry }) {
  const courseTitle =
    typeof entry.course === 'object'
      ? entry.course.title
      : entry.course || '—';

  return (
    <div className="card-interactive flex items-center justify-between gap-3">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          <Badge variant="terra">{entry.day}</Badge>
          {entry.room && (
            <span className="text-[11px] text-mute flex items-center gap-1">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">{entry.room}</span>
            </span>
          )}
        </div>
        <p className="font-bold text-ink">
          {entry.startTime} – {entry.endTime}
        </p>
        <p className="text-body-xs text-mute mt-0.5 truncate">{courseTitle}</p>
      </div>
    </div>
  );
}