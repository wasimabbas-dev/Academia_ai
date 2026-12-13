import { HeartPulse } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AppFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto hidden border-t border-border bg-[var(--surface)] px-4 py-3 sm:px-6 md:block" aria-label="Academia AI footer">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 text-[11px] text-mute sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-ink">Academia AI</span>
          <span aria-hidden="true">·</span>
          <span>Built for student learning and academic organization</span>
          <span className="inline-flex items-center gap-1 text-forest-700" title="Supporting student well-being"><HeartPulse className="h-3.5 w-3.5" /><span className="sr-only">Supporting student well-being</span></span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/settings" className="hover:text-ink hover:underline">Privacy</Link>
          <span className="inline-flex items-center gap-1"><span aria-hidden="true">©</span>{year} Waseem Abbas</span>
        </div>
      </div>
    </footer>
  );
}
