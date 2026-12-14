import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, CheckCircle2, Circle, Clock3, LoaderCircle, Plus, Save, Search, Trash2 } from 'lucide-react';
import { useCourses } from '../../hooks/useCourses';
import { syllabusAPI } from '../../api/syllabus';
import { useToast } from '../../components/ui/Toast';
import { Button, EmptyState, Modal, Spinner } from '../../components/ui';
import { ProgressBar } from '../../components/ui/ProgressBar';

const filters = [
  { id: 'all', label: 'All topics' },
  { id: 'todo', label: 'To study' },
  { id: 'done', label: 'Completed' },
];

export default function Syllabus() {
  const { data: courses = [], loading: coursesLoading } = useCourses();
  const { addToast } = useToast();
  const [courseId, setCourseId] = useState('');
  const [topics, setTopics] = useState([]);
  const [topicTitle, setTopicTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [courseProgress, setCourseProgress] = useState({});
  const [pendingCourseId, setPendingCourseId] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!courseId && courses.length) setCourseId(courses[0]._id);
    if (courseId && !courses.some((course) => course._id === courseId)) setCourseId(courses[0]?._id || '');
  }, [courses, courseId]);

  useEffect(() => {
    let active = true;
    if (!courseId) {
      setTopics([]); setDirty(false); setLoading(false); setError('');
      return () => { active = false; };
    }
    setTopics([]); setLoading(true); setError(''); setDirty(false); setFilter('all'); setSearch('');
    syllabusAPI.getByCourse(courseId)
      .then(({ data }) => { if (active) setTopics(Array.isArray(data.topics) ? data.topics : []); })
      .catch((err) => { if (active) setError(err.response?.data?.message || 'Could not load this course syllabus.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [courseId, reloadKey]);

  useEffect(() => {
    let active = true;
    if (!courses.length) { setCourseProgress({}); return () => { active = false; }; }
    Promise.all(courses.map(async (course) => {
      try {
        const { data } = await syllabusAPI.getByCourse(course._id);
        const list = Array.isArray(data.topics) ? data.topics : [];
        return [course._id, { total: list.length, completed: list.filter((topic) => topic.isCompleted).length }];
      } catch { return [course._id, null]; }
    })).then((rows) => { if (active) setCourseProgress(Object.fromEntries(rows)); });
    return () => { active = false; };
  }, [courses]);

  const completed = useMemo(() => topics.filter((topic) => topic.isCompleted).length, [topics]);
  const remaining = topics.length - completed;
  const percent = topics.length ? Math.round(completed * 100 / topics.length) : 0;
  const selectedCourse = courses.find((course) => course._id === courseId);
  const filteredTopics = useMemo(() => topics
    .map((topic, index) => ({ topic, index }))
    .filter(({ topic }) => filter === 'all' || (filter === 'done' ? topic.isCompleted : !topic.isCompleted))
    .filter(({ topic }) => topic.title.toLowerCase().includes(search.trim().toLowerCase())), [topics, filter, search]);

  const chooseCourse = (id) => {
    if (id === courseId) return;
    if (dirty) setPendingCourseId(id);
    else setCourseId(id);
  };

  const addTopic = (event) => {
    event.preventDefault();
    const title = topicTitle.trim();
    if (!title) return;
    if (title.length > 200) { addToast('Topic titles must be 200 characters or fewer.', 'error'); return; }
    if (topics.some((topic) => topic.title.trim().toLowerCase() === title.toLowerCase())) { addToast('That topic is already on this syllabus.', 'error'); return; }
    setTopics((current) => [...current, { title, isCompleted: false }]);
    setTopicTitle(''); setDirty(true);
  };

  const saveTopics = async () => {
    if (!courseId) return;
    setSaving(true);
    try {
      const { data } = await syllabusAPI.upsert(courseId, { topics });
      setTopics(Array.isArray(data.topics) ? data.topics : topics);
      setDirty(false);
      setCourseProgress((current) => ({ ...current, [courseId]: { total: topics.length, completed } }));
      addToast('Syllabus saved.', 'success');
    } catch (err) { addToast(err.response?.data?.message || 'Could not save this syllabus.', 'error'); }
    finally { setSaving(false); }
  };

  if (coursesLoading) return <div className="page-container flex justify-center py-20"><Spinner size="w-8 h-8" /></div>;

  return <div className="page-container max-w-7xl">
    <header className="mb-3 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-forest-800">Learning map</p><h1 className="page-title mt-1">Syllabus &amp; progress</h1><p className="page-description mt-1">Break each course into topics and track what you have covered.</p></div>
      {courses.length > 0 && (dirty || saving) ? <Button onClick={saveTopics} disabled={!dirty || saving || loading || Boolean(error)} className="w-full sm:w-auto">{saving ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}{saving ? 'Saving syllabus…' : 'Save changes'}</Button> : courses.length > 0 ? <span className="inline-flex items-center gap-2 self-start rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800 sm:self-auto"><Check className="h-4 w-4" />{loading ? 'Loading syllabus…' : 'All changes saved'}</span> : null}
    </header>

    {!courses.length ? <EmptyState title="Add a course to build your syllabus" subtitle="Your course topics and completion progress will be organized here." action={{ label: 'Go to courses', onClick: () => { window.location.href = '/courses'; } }} icon={<BookOpen className="h-10 w-10 text-forest-800" />} /> : <div className="grid items-start gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="min-w-0 rounded-xl border border-border bg-[var(--surface)] p-3 lg:max-h-[calc(100dvh-11rem)] lg:overflow-y-auto" aria-label="Course selector">
        <div className="mb-3 lg:hidden"><label htmlFor="syllabus-course" className="field-label">Select course</label><select id="syllabus-course" value={courseId} onChange={(event) => chooseCourse(event.target.value)} className="input-field min-h-11 !py-2.5">{courses.map((course) => <option key={course._id} value={course._id}>{course.title}{course.code ? ` · ${course.code}` : ''}</option>)}</select></div>
        <div className="hidden items-center justify-between px-2 pb-2 pt-1 lg:flex"><h2 className="text-sm font-semibold text-ink">Your courses</h2><span className="text-[11px] text-mute">{courses.length}</span></div>
        <div className="hidden space-y-1 lg:block">
          {courses.map((course) => {
            const summary = courseProgress[course._id];
            const progress = summary?.total ? Math.round(summary.completed * 100 / summary.total) : 0;
            const active = course._id === courseId;
            return <button key={course._id} type="button" onClick={() => chooseCourse(course._id)} aria-current={active ? 'true' : undefined} className={'w-full min-w-0 rounded-lg border p-2.5 text-left transition ' + (active ? 'border-forest-300 bg-forest-50/70' : 'border-transparent hover:border-border hover:bg-[var(--background)]')}>
              <span className="flex items-center gap-2"><span className={'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ' + (active ? 'bg-forest-700 text-white' : 'bg-slate-100 text-slate-600')}>{course.code?.slice(0, 3) || 'CRS'}</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium text-ink">{course.title}</span><span className="mt-0.5 block truncate text-[10px] text-mute">{course.code || course.instructor || 'Course'}</span></span>{active && <ArrowRight className="h-3.5 w-3.5 shrink-0 text-forest-800" />}</span>
              <span className="mt-2 flex items-center justify-between text-[10px] text-mute"><span>{summary ? `${summary.completed}/${summary.total} topics` : 'Loading progress'}</span><span>{summary?.total ? `${progress}%` : '—'}</span></span>
              <span className="mt-1 block h-1 overflow-hidden rounded-full bg-slate-200"><span className="block h-full rounded-full bg-forest-700 transition-all" style={{ width: `${progress}%` }} /></span>
            </button>;
          })}
        </div>
      </aside>

      <div className="min-w-0 space-y-5">
        {selectedCourse && <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
          <div className="bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-900 px-5 py-5 text-white sm:px-6 sm:py-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-start gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10"><BookOpen className="h-5 w-5" /></span><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-200">Course syllabus</p><h2 className="mt-1 truncate text-lg font-semibold sm:text-xl">{selectedCourse.title}</h2><p className="mt-1 truncate text-xs text-blue-200">{selectedCourse.code || selectedCourse.instructor || 'Your course topic plan'}</p></div></div>
              <div className="flex items-center gap-2 self-end rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs sm:self-auto"><CheckCircle2 className="h-4 w-4 text-emerald-300" /><span>{percent}% complete</span></div>
            </div>
            <div className="mt-5"><div className="mb-2 flex justify-between text-[11px] text-blue-100"><span>Course coverage</span><span>{completed} of {topics.length} topics</span></div><ProgressBar percentage={percent} variant="success" /></div>
          </div>
          <div className="grid grid-cols-3 divide-x divide-border">
            <div className="p-3 text-center sm:p-4"><p className="text-lg font-semibold text-ink">{topics.length}</p><p className="text-[10px] text-mute sm:text-xs">Total topics</p></div>
            <div className="p-3 text-center sm:p-4"><p className="text-lg font-semibold text-emerald-700">{completed}</p><p className="text-[10px] text-mute sm:text-xs">Completed</p></div>
            <div className="p-3 text-center sm:p-4"><p className="text-lg font-semibold text-ink">{remaining}</p><p className="text-[10px] text-mute sm:text-xs">To study</p></div>
          </div>
        </section>}

        <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
          <div className="border-b border-border px-4 py-4 sm:px-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-base font-semibold text-ink">Course topics</h2><p className="mt-1 text-xs text-mute">Mark topics complete as you work through your course.</p></div><div className="inline-flex w-fit rounded-xl border border-border bg-slate-50 p-1">{filters.map((item) => <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)} className={'rounded-lg px-2.5 py-1.5 text-[10px] font-medium transition sm:px-3 sm:text-xs ' + (filter === item.id ? 'bg-white text-forest-800 shadow-sm' : 'text-mute hover:text-ink')}>{item.label}</button>)}</div></div>
            {topics.length > 4 && <label className="relative mt-3 block"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search syllabus topics" placeholder="Find a topic" className="input-field !py-2 !pl-9 text-sm" /></label>}
          </div>

          {loading ? <div className="flex min-h-48 items-center justify-center"><Spinner size="h-7 w-7" /></div> : error ? <div className="m-4 rounded-xl border border-error-light bg-error-light/40 p-4 text-sm text-error-text" role="alert">{error}<button type="button" onClick={() => setReloadKey((value) => value + 1)} className="ml-2 font-medium underline">Try again</button></div> : <>
            {topics.length === 0 ? <div className="px-5 py-10 text-center"><span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-forest-800"><BookOpen className="h-5 w-5" /></span><p className="mt-3 text-sm font-semibold text-ink">No topics on this syllabus yet</p><p className="mt-1 text-xs text-mute">Add topics below to create a study outline for {selectedCourse?.title}.</p></div>
              : filteredTopics.length ? <ul className="divide-y divide-border">{filteredTopics.map(({ topic, index }) => <li key={topic._id || `${topic.title}-${index}`} className="group flex items-start gap-2.5 px-3 py-3 transition hover:bg-slate-50/70 sm:items-center sm:gap-3 sm:px-5 sm:py-3.5">
                <button type="button" aria-label={topic.isCompleted ? `Mark ${topic.title} incomplete` : `Mark ${topic.title} complete`} aria-pressed={Boolean(topic.isCompleted)} onClick={() => { setTopics((current) => current.map((item, i) => i === index ? { ...item, isCompleted: !item.isCompleted } : item)); setDirty(true); }} className={'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ' + (topic.isCompleted ? 'bg-emerald-50 text-emerald-700' : 'text-slate-400 hover:bg-forest-50 hover:text-forest-800')}>
                  {topic.isCompleted ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
                </button>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-semibold tabular-nums text-slate-500">{String(index + 1).padStart(2, '0')}</span>
                <span className={'min-w-0 flex-1 break-words pt-1 text-sm leading-5 sm:pt-0 sm:text-[15px] ' + (topic.isCompleted ? 'text-mute line-through' : 'text-ink')}>{topic.title}</span>
                {topic.isCompleted && <span className="hidden items-center gap-1 text-[10px] font-medium text-emerald-700 sm:inline-flex"><Check className="h-3.5 w-3.5" />Done</span>}
                <button type="button" aria-label={`Remove ${topic.title}`} onClick={() => { setTopics((current) => current.filter((_, i) => i !== index)); setDirty(true); }} className="rounded-lg p-2 text-slate-400 transition hover:bg-error-light hover:text-error-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error-dark"><Trash2 className="h-4 w-4" /></button>
              </li>)}</ul> : <div className="px-5 py-9 text-center"><Search className="mx-auto h-5 w-5 text-slate-400" /><p className="mt-2 text-sm font-medium text-ink">No matching topics</p><p className="mt-1 text-xs text-mute">Try another search or filter.</p></div>}

            <form onSubmit={addTopic} className="flex flex-col gap-2.5 border-t border-border bg-slate-50/60 p-3.5 sm:flex-row sm:p-4">
              <label className="sr-only" htmlFor="new-topic">New syllabus topic</label>
              <input id="new-topic" value={topicTitle} onChange={(event) => setTopicTitle(event.target.value)} maxLength={200} disabled={saving} placeholder="Add a topic to this course…" className="input-field !py-2.5 sm:flex-1" />
              <Button type="submit" variant="secondary" disabled={!topicTitle.trim() || loading || saving || Boolean(error)} className="w-full sm:w-auto"><Plus className="mr-2 h-4 w-4" />Add topic</Button>
            </form>
          </>}
        </section>
        <p className="flex items-center gap-2 px-1 text-[11px] text-mute"><Clock3 className="h-3.5 w-3.5" />Topic changes stay on this device until you select Save changes.</p>
      </div>
    </div>}

    <Modal isOpen={Boolean(pendingCourseId)} onClose={() => setPendingCourseId('')}>
      <div className="p-5 sm:p-6"><h2 className="text-lg font-semibold text-ink">Discard unsaved changes?</h2><p className="mt-2 text-sm leading-6 text-mute">Your edits to {selectedCourse?.title || 'this course'} have not been saved. Switching courses will discard them.</p><div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button variant="secondary" onClick={() => setPendingCourseId('')}>Keep editing</Button><Button variant="danger" onClick={() => { setCourseId(pendingCourseId); setPendingCourseId(''); setDirty(false); }}>Discard and switch</Button></div></div>
    </Modal>
  </div>;
}
