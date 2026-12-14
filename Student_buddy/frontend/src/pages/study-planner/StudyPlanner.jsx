import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, Clock3, RefreshCw, Sparkles, Trash2, WandSparkles } from 'lucide-react';
import { Button, EmptyState, Modal, Spinner, useToast } from '../../components/ui';
import { studyPlanAPI } from '../../api/studyPlans';
import { courseAPI } from '../../api/courses';
import { taskAPI } from '../../api/tasks';
import { syllabusAPI } from '../../api/syllabus';
import { formatDate } from '../../lib/format';

export default function StudyPlanner() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [maxSessions, setMaxSessions] = useState(5);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [generating, setGenerating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionId, setActionId] = useState('');
  const [sourceStatus, setSourceStatus] = useState({ loading: true, topics: 0, tasks: 0 });
  const { addToast } = useToast();

  const checkPlanSources = useCallback(async () => {
    setSourceStatus((current) => ({ ...current, loading: true }));
    try {
      const [courseResponse, taskResponse] = await Promise.all([courseAPI.list(), taskAPI.list()]);
      const courses = courseResponse.data || [];
      const tasks = (taskResponse.data || []).filter((task) => {
        const due = new Date(task.dueDate).getTime();
        return task.status === 'pending' && task.course && due >= Date.now() - 86400000 && due <= Date.now() + 21 * 86400000;
      });
      const syllabusResponses = await Promise.all(courses.map((course) => syllabusAPI.getByCourse(course._id).catch(() => ({ data: { topics: [] } }))));
      const topics = syllabusResponses.flatMap((response) => response.data?.topics || []).filter((topic) => !topic.isCompleted).length;
      setSourceStatus({ loading: false, topics, tasks: tasks.length });
    } catch {
      setSourceStatus({ loading: false, topics: 0, tasks: 0, error: true });
    }
  }, []);

  const loadPlans = useCallback(async () => {
    setLoading(true); setError('');
    try { const response = await studyPlanAPI.list(); setPlans(response.data || []); }
    catch (err) { setError(err.response?.data?.message || 'Study plans could not be loaded.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { loadPlans(); }, [loadPlans]);
  useEffect(() => { checkPlanSources(); }, [checkPlanSources]);

  const plan = plans[0];
  const sessions = useMemo(() => [...(plan?.sessions || [])].sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt)), [plan]);
  const completeCount = sessions.filter((session) => session.status === 'completed').length;
  const minutes = sessions.filter((session) => session.status !== 'skipped').reduce((sum, session) => sum + (session.durationMinutes || 0), 0);
  const hasPlanSources = sourceStatus.topics + sourceStatus.tasks > 0;
  const openPlanBuilder = () => {
    if (sourceStatus.loading) return;
    if (!hasPlanSources) { addToast('Add an unfinished syllabus topic or an upcoming task first.', 'warning'); return; }
    setModalOpen(true);
  };

  const generate = async (event) => {
    event.preventDefault(); setGenerating(true);
    try {
      const response = await studyPlanAPI.generate({ maxSessions: Number(maxSessions), durationMinutes: Number(durationMinutes) });
      setModalOpen(false); await loadPlans();
      addToast(response.data.notice || 'Your weekly study plan is ready.', response.data.notice ? 'info' : 'success');
    } catch (err) { addToast(err.response?.data?.message || 'Could not create a study plan.', 'error'); }
    finally { setGenerating(false); }
  };

  const updateSession = async (session, patch) => {
    setActionId(session._id);
    try {
      await studyPlanAPI.updateSession(plan._id, session._id, patch);
      await loadPlans();
      addToast(patch.status === 'completed' ? 'Session marked complete.' : 'Session moved to tomorrow.', 'success');
    } catch (err) { addToast(err.response?.data?.message || 'Could not update this session.', 'error'); }
    finally { setActionId(''); }
  };

  const deletePlan = async () => {
    if (!plan) return;
    setDeleting(true);
    try { await studyPlanAPI.delete(plan._id); await loadPlans(); addToast('Study plan deleted.', 'success'); }
    catch (err) { addToast(err.response?.data?.message || 'Could not delete the plan.', 'error'); }
    finally { setDeleting(false); }
  };

  return (
    <div className="page-container max-w-6xl">
      <header className="page-header">
        <div><p className="text-xs font-medium uppercase tracking-[0.12em] text-mute">Personal learning</p><h1 className="page-title mt-1">Study planner</h1><p className="page-description">A manageable plan built around unfinished topics, revision signals and deadlines.</p></div>
        <Button onClick={openPlanBuilder} disabled={sourceStatus.loading || !hasPlanSources}><span className="inline-flex items-center gap-2"><WandSparkles className="h-4 w-4" />Build weekly plan</span></Button>
      </header>
      {!sourceStatus.loading && !hasPlanSources && <section className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5" role="status"><h2 className="text-sm font-semibold text-amber-950">Add study items before building a plan</h2><p className="mt-1 text-xs leading-5 text-amber-900">A plan needs at least one unfinished syllabus topic or a pending task due within the next three weeks.{sourceStatus.error ? ' We could not check your items just now; try again.' : ''}</p><div className="mt-3 flex flex-wrap gap-2"><a href="/syllabus" className="inline-flex min-h-10 items-center rounded-xl bg-white px-3 text-xs font-medium text-amber-950 shadow-sm">Add syllabus topics</a><a href="/tasks" className="inline-flex min-h-10 items-center rounded-xl bg-white px-3 text-xs font-medium text-amber-950 shadow-sm">Add an upcoming task</a>{sourceStatus.error && <button type="button" onClick={checkPlanSources} className="min-h-10 rounded-xl px-3 text-xs font-medium text-amber-950 underline">Check again</button>}</div></section>}
      {loading ? <div className="flex min-h-72 items-center justify-center"><Spinner size="h-8 w-8" /></div>
        : error ? <section role="alert" className="rounded-2xl border border-error-light bg-error-light/50 p-5 text-sm text-error-text"><p>{error}</p><Button className="mt-4" variant="secondary" onClick={loadPlans}>Try again</Button></section>
            : !plan ? <EmptyState title="Plan a focused study week" subtitle="Build a schedule from your syllabus topics and tasks due soon. You can complete or move sessions later." action={{ label: hasPlanSources ? 'Build weekly plan' : 'Add study items', onClick: hasPlanSources ? openPlanBuilder : () => window.location.assign('/syllabus') }} icon={<CalendarDays className="h-10 w-10 text-forest-700" />} />
            : <>
              <section className="mb-5 grid gap-3 sm:grid-cols-3">
                <div className="card !p-4"><p className="text-xs text-mute">Sessions</p><p className="mt-1 text-2xl font-semibold text-ink">{sessions.length}</p></div>
                <div className="card !p-4"><p className="text-xs text-mute">Completed</p><p className="mt-1 text-2xl font-semibold text-ink">{completeCount}<span className="ml-1 text-sm font-normal text-mute">/ {sessions.length}</span></p></div>
                <div className="card !p-4"><p className="text-xs text-mute">Planned study time</p><p className="mt-1 text-2xl font-semibold text-ink">{Math.floor(minutes / 60)}<span className="ml-1 text-sm font-normal text-mute">hr</span> {minutes % 60}<span className="ml-1 text-sm font-normal text-mute">min</span></p></div>
              </section>
              <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
                <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div><h2 className="text-base font-semibold text-ink">{plan.title}</h2><p className="mt-1 flex items-center gap-1.5 text-xs text-mute"><Sparkles className="h-3.5 w-3.5" />{plan.generatedBy === 'ai' ? 'AI suggestions · you can edit each session' : 'Priority-based plan · AI planner unavailable'}</p></div>
                  <div className="flex items-center gap-2"><Button variant="secondary" onClick={() => setModalOpen(true)}><RefreshCw className="mr-2 h-4 w-4" />Regenerate</Button><button type="button" onClick={deletePlan} disabled={deleting} aria-label="Delete study plan" className="rounded-xl border border-border p-2.5 text-mute hover:bg-error-light hover:text-error-dark"><Trash2 className="h-4 w-4" /></button></div>
                </div>
                {sessions.length ? <ol className="divide-y divide-border">{sessions.map((session, index) => {
                  const isDone = session.status === 'completed';
                  const isSkipped = session.status === 'skipped';
                  const iconClass = isDone ? 'bg-success-light text-success-text' : 'bg-forest-50 text-forest-700';
                  const titleClass = isSkipped ? 'text-mute line-through' : 'text-ink';
                  return <li key={session._id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                    <div className={'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ' + iconClass}>{isDone ? <CheckCircle2 className="h-4 w-4" /> : <span className="text-xs font-semibold">{String(index + 1).padStart(2, '0')}</span>}</div>
                    <div className="min-w-0 flex-1"><p className={'text-sm font-medium ' + titleClass}>{session.topic}</p><p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-mute"><span>{session.course?.title || 'Course'}</span><span>·</span><span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{formatDate(session.startsAt)}</span><span>·</span><span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" />{session.durationMinutes} min</span></p></div>
                    <div className="flex items-center gap-2 sm:justify-end">{session.status === 'planned' ? <><Button disabled={actionId === session._id} onClick={() => updateSession(session, { status: 'completed' })}><CheckCircle2 className="mr-1.5 h-4 w-4" />Complete</Button><Button variant="secondary" disabled={actionId === session._id} onClick={() => { const next = new Date(session.startsAt); next.setDate(next.getDate() + 1); updateSession(session, { startsAt: next.toISOString() }); }}>Tomorrow</Button></> : <span className={'rounded-full px-2.5 py-1 text-xs font-medium ' + (isDone ? 'bg-success-light text-success-text' : 'bg-slate-100 text-slate-500')}>{isDone ? 'Completed' : 'Skipped'}</span>}</div>
                  </li>;
                })}</ol> : <div className="p-8 text-center text-sm text-mute">This plan has no sessions. Add syllabus topics or tasks, then generate another plan.</div>}
              </section>
            </>}
      <Modal isOpen={modalOpen} onClose={() => !generating && setModalOpen(false)}>
        <div className="modal-body"><div className="mb-5 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><WandSparkles className="h-5 w-5" /></span><div><h2 className="modal-title !mb-0">Build a study plan</h2><p className="mt-1 text-xs text-mute">Using {sourceStatus.topics} unfinished topics and {sourceStatus.tasks} upcoming tasks. You can update each session later.</p></div></div>
          <form onSubmit={generate} className="space-y-4"><div><label className="field-label" htmlFor="plan-sessions">Sessions this week</label><input id="plan-sessions" type="number" min="1" max="14" value={maxSessions} onChange={(event) => setMaxSessions(event.target.value)} className="input-field" required /><p className="field-helper">Choose from 1 to 14 sessions.</p></div><fieldset><legend className="field-label">Minutes per session</legend><div className="grid grid-cols-4 gap-2">{[20, 30, 45, 60].map((minutesOption) => <button key={minutesOption} type="button" aria-pressed={durationMinutes === minutesOption} onClick={() => setDurationMinutes(minutesOption)} className={'min-h-11 rounded-xl border text-xs font-medium ' + (durationMinutes === minutesOption ? 'border-blue-700 bg-blue-50 text-blue-800' : 'border-border bg-white text-mute hover:bg-slate-50')}>{minutesOption} min</button>)}</div></fieldset><div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end"><Button type="button" variant="ghost" disabled={generating} onClick={() => setModalOpen(false)}>Cancel</Button><Button type="submit" disabled={generating}>{generating ? <><Spinner size="h-4 w-4" />Building…</> : <><Sparkles className="mr-2 h-4 w-4" />Generate plan</>}</Button></div></form>
        </div>
      </Modal>
    </div>
  );
}
