import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, BarChart3, BookOpen, Clock3, Target, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState, Spinner } from '../../components/ui';
import { progressAPI } from '../../api/progress';

const periods = [{ id: 'week', label: '7 days' }, { id: 'month', label: '30 days' }, { id: 'term', label: '90 days' }];

export default function Progress() {
  const [period, setPeriod] = useState('week');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const response = await progressAPI.report(period); setReport(response.data); }
    catch (err) { setError(err.response?.data?.message || 'Progress report could not be loaded.'); }
    finally { setLoading(false); }
  }, [period]);
  useEffect(() => { load(); }, [load]);

  const maxMinutes = useMemo(() => Math.max(30, ...(report?.weeklyActivity || []).map((item) => item.minutes || 0)), [report]);
  const summary = report?.overview;

  return (
    <div className="page-container max-w-6xl">
      <header className="page-header"><div><p className="text-xs font-medium uppercase tracking-[0.12em] text-mute">Learning insights</p><h1 className="page-title mt-1">Progress reports</h1><p className="page-description">A view of the work you have recorded in Academia AI.</p></div><div className="inline-flex rounded-xl border border-border bg-white p-1">{periods.map((item) => <button type="button" key={item.id} aria-pressed={period === item.id} onClick={() => setPeriod(item.id)} className={'rounded-lg px-3 py-1.5 text-xs font-medium ' + (period === item.id ? 'bg-forest-700 text-white' : 'text-mute hover:bg-forest-50')}>{item.label}</button>)}</div></header>
      {loading ? <div className="flex min-h-72 items-center justify-center"><Spinner size="h-8 w-8" /></div>
        : error ? <section role="alert" className="rounded-xl border border-error-light bg-error-light/50 p-4 text-sm text-error-text">{error}<button type="button" onClick={load} className="ml-3 font-medium underline">Retry</button></section>
          : !summary ? <EmptyState title="No learning activity yet" subtitle="Add tasks, syllabus topics, study sessions or take a quiz to see your progress here." /> : <>
            <section className="mb-6 grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
              {[
                { title: 'Task completion', value: summary.taskCompletion + '%', sub: summary.completedTasks + ' of ' + summary.taskCount + ' tasks', icon: Target },
                { title: 'Average quiz score', value: summary.averageScore === null ? '—' : summary.averageScore + '%', sub: summary.quizCount + ' completed quizzes', icon: BarChart3 },
                { title: 'Syllabus progress', value: summary.syllabusProgress + '%', sub: 'Topics marked complete', icon: BookOpen },
                { title: 'Study time logged', value: Math.floor(summary.studyMinutes / 60) + 'h ' + (summary.studyMinutes % 60) + 'm', sub: summary.revisionsCompleted + ' review sessions', icon: Clock3 },
              ].map((stat) => <div key={stat.title} className="card !p-3 sm:!p-4"><div className="flex items-center justify-between gap-1"><p className="text-[11px] leading-4 text-mute sm:text-xs">{stat.title}</p><stat.icon className="h-4 w-4 shrink-0 text-forest-700" /></div><p className="mt-2 text-xl font-semibold tabular-nums text-ink sm:text-2xl">{stat.value}</p><p className="mt-1 text-[10px] leading-4 text-mute sm:text-[11px]">{stat.sub}</p></div>)}
            </section>
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,.8fr)]">
              <section className="card !p-5"><div className="mb-5 flex items-center gap-2"><Activity className="h-4 w-4 text-forest-700" /><div><h2 className="text-sm font-semibold text-ink">Completed study sessions</h2><p className="mt-0.5 text-xs text-mute">Minutes recorded from sessions you mark complete.</p></div></div>
                {report.weeklyActivity?.some((item) => item.minutes) ? <div className="flex h-48 items-end gap-2 border-b border-border pb-2">{report.weeklyActivity.map((item) => <div key={item.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"><span className="text-[10px] text-mute">{item.minutes ? item.minutes + 'm' : ''}</span><div className="w-full max-w-8 rounded-t-lg bg-blue-500 transition-all" style={{ height: Math.max(item.minutes ? 6 : 0, (item.minutes / maxMinutes) * 118) }} title={item.minutes + ' minutes'} /><span className="text-[9px] text-mute">{new Date(item.date + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short' })}</span></div>)}</div> : <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-mute">No completed study sessions in this period yet.</p>}
              </section>
              <section className="card !p-5"><div className="mb-4 flex items-center gap-2"><TrendingUp className="h-4 w-4 text-forest-700" /><h2 className="text-sm font-semibold text-ink">Topics to revisit</h2></div>
                {report.weakTopics?.length ? <div className="space-y-3">{report.weakTopics.slice(0, 6).map((item) => <div key={item.course + item.topic} className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="truncate text-sm font-medium text-ink">{item.topic}</p><p className="truncate text-xs text-mute">{item.course} · last quiz {item.lastQuizScore}%</p></div><span className="shrink-0 rounded-full bg-warning-light px-2.5 py-1 text-xs font-medium text-warning-text">{item.confidence}%</span></div>)}<Link to="/revision" className="inline-block pt-1 text-xs font-medium text-forest-700 hover:underline">Open revision center</Link></div> : <p className="text-sm leading-6 text-mute">There are no low-confidence topic signals yet. Take a quiz linked to syllabus topics to start tracking.</p>}
              </section>
            </div>
            <section className="mt-5 overflow-hidden rounded-2xl border border-border bg-white"><div className="border-b border-border px-4 py-4 sm:px-5"><h2 className="text-sm font-semibold text-ink">Course overview</h2></div>{report.courses?.length ? <div className="grid gap-3 p-3 sm:p-4 lg:grid-cols-2">{report.courses.map((course) => <article key={course._id} className="rounded-2xl border border-border bg-[var(--background)] p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="break-words text-sm font-semibold leading-5 text-ink">{course.title}</p><p className="mt-1 text-xs text-mute">{course.code || 'Course'}</p></div><span className="shrink-0 rounded-full bg-forest-50 px-2.5 py-1 text-xs font-semibold text-forest-800">{course.syllabusProgress}%</span></div><div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-3"><div><p className="text-[10px] leading-4 text-mute">Topics</p><p className="mt-1 text-xs font-semibold text-ink">{course.completedTopics}/{course.topicCount}</p></div><div><p className="text-[10px] leading-4 text-mute">Quiz avg.</p><p className="mt-1 text-xs font-semibold text-ink">{course.averageScore === null ? '—' : course.averageScore + '%'}</p></div><div><p className="text-[10px] leading-4 text-mute">Tasks</p><p className="mt-1 text-xs font-semibold text-ink">{course.completedTasks}/{course.taskCount}</p></div></div></article>)}</div> : <p className="p-5 text-sm text-mute">Add a course to see course-level activity.</p>}</section>
          </>}
    </div>
  );
}
