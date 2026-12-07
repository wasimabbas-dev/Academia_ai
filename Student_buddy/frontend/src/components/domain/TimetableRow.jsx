import { Badge } from '../ui/Badge';

export default function TimetableRow({ entry }) {
  const courseTitle = typeof entry.course === 'object' ? entry.course.title : entry.course || '—';
  return (
    <div className="card-interactive flex items-center justify-between">
      <div>
        <h4 className="font-bold text-ink">{entry.day}</h4>
        <p className="text-body-xs text-mute">{entry.startTime} – {entry.endTime} • {courseTitle}</p>
        {entry.room && <p className="text-body-xs text-forest-300">Room: {entry.room}</p>}
      </div>
      <Badge variant="info">{entry.day}</Badge>
    </div>
  );
}