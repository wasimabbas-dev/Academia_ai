import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, ShieldCheck, Trophy } from 'lucide-react';
import { Button, EmptyState, Spinner } from '../components/ui';
import { progressAPI } from '../api/progress';

export default function Leaderboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    progressAPI.leaderboard().then((result) => { if (active) setData(result.data); })
      .catch((err) => { if (active) setError(err.response?.data?.message || 'Leaderboard could not be loaded.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  return <div className="page-container max-w-4xl">
    <header className="page-header"><div><p className="text-xs font-medium uppercase tracking-[0.12em] text-mute">Opt-in cohort view</p><h1 className="page-title mt-1">Class leaderboard</h1><p className="page-description">Compare quiz performance with students in your program who chose to participate.</p></div><Link to="/settings" className="btn-secondary !px-4 !py-2.5 text-sm">Privacy settings</Link></header>
    <div className="mb-5 flex gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-4 text-sm text-blue-900"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" /><p>Participation is optional. Names are shortened, email addresses are never shown, and a cohort is hidden until three students opt in.</p></div>
    {loading ? <div className="flex min-h-64 items-center justify-center"><Spinner size="h-8 w-8" /></div> : error ? <section role="alert" className="rounded-xl border border-error-light bg-error-light/50 p-4 text-sm text-error-text">{error}</section> : !data?.available ? <EmptyState title="Leaderboard not available yet" subtitle={data?.message || 'Turn on participation and complete a quiz to join your cohort.'} action={{ label: 'Review privacy settings', onClick: () => { window.location.href = '/settings'; } }} icon={<Trophy className="h-10 w-10 text-forest-700" />} /> : <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-card"><div className="border-b border-border px-5 py-4"><h2 className="text-sm font-semibold text-ink">{data.cohort}</h2><p className="mt-1 text-xs text-mute">Ranked by average completed quiz score; completed quiz count is shown for context.</p></div><div className="divide-y divide-border">{data.students.map((student) => <div key={student.rank} className="flex items-center gap-3 px-5 py-4"><span className={'flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold ' + (student.rank <= 3 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600')}>{student.rank <= 3 ? <Award className="h-4 w-4" /> : student.rank}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{student.displayName}</p><p className="text-xs text-mute">{student.quizzesCompleted} completed quizzes</p></div><p className="text-lg font-semibold text-ink">{student.averageScore}%</p></div>)}</div></section>}
  </div>;
}
