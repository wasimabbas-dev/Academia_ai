import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle2, Clock3, LayoutGrid, List, Repeat2, Sparkles } from 'lucide-react';
import { Badge, Button, EmptyState, ProgressBar, Spinner, useToast } from '../../components/ui';
import { revisionAPI } from '../../api/revision';

const grades = [
  { value: 'again', label: 'Again' },
  { value: 'hard', label: 'Hard' },
  { value: 'good', label: 'Good' },
  { value: 'easy', label: 'Easy' },
];

export default function RevisionCenter() {
  const [records, setRecords] = useState([]);
  const [filter, setFilter] = useState('due');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeId, setActiveId] = useState('');
  const [layout, setLayout] = useState('grid');
  const { addToast } = useToast();
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const response = await revisionAPI.list(); setRecords(response.data || []); }
    catch (err) { setError(err.response?.data?.message || 'Revision topics could not be loaded.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const due = useMemo(() => records.filter((record) => record.isDue), [records]);
  const visible = filter === 'due' ? due : records;
  const assessed = records.filter((record) => record.quizAttempts > 0);
  const average = assessed.length ? Math.round(assessed.reduce((sum, record) => sum + record.confidence, 0) / assessed.length) : null;

  const markReviewed = async (record, grade) => {
    setActiveId(record._id);
    try { await revisionAPI.review(record._id, grade); await load(); addToast('Review saved. Your next review date was updated.', 'success'); }
    catch (err) { addToast(err.response?.data?.message || 'Could not save this review.', 'error'); }
    finally { setActiveId(''); }
  };

  return (
    <div className="page-container max-w-5xl">
      <header className="page-header"><div><button type="button" onClick={() => window.history.state?.idx > 0 ? navigate(-1) : navigate('/')} className="mb-3 inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-mute hover:text-ink"><ArrowLeft className="h-4 w-4" />Back</button><p className="text-xs font-medium uppercase tracking-[0.12em] text-mute">Recall practice</p><h1 className="page-title mt-1">Revision center</h1><p className="page-description">Review syllabus topics due for recall.</p></div><div className="flex items-center gap-2"><div className="inline-flex rounded-lg border border-border bg-[var(--surface)] p-0.5" role="group" aria-label="Choose revision layout"><button type="button" aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')} aria-label="Grid view" title="Grid view" className={'flex h-9 w-9 items-center justify-center rounded-md ' + (layout === 'grid' ? 'bg-[var(--background)] text-ink' : 'text-mute')}><LayoutGrid className="h-4 w-4" /></button><button type="button" aria-pressed={layout === 'list'} onClick={() => setLayout('list')} aria-label="Rows view" title="Rows view" className={'flex h-9 w-9 items-center justify-center rounded-md ' + (layout === 'list' ? 'bg-[var(--background)] text-ink' : 'text-mute')}><List className="h-4 w-4" /></button></div><Link to="/syllabus" className="btn-secondary !px-3 !py-2.5 text-xs sm:text-sm">Manage syllabus</Link></div></header>
      <section className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="card !p-4"><p className="text-xs text-mute">Due for review</p><p className="mt-1 text-2xl font-semibold text-ink">{due.length}</p></div>
        <div className="card !p-4"><p className="text-xs text-mute">Topics assessed</p><p className="mt-1 text-2xl font-semibold text-ink">{assessed.length}<span className="ml-1 text-sm font-normal text-mute">/ {records.length}</span></p></div>
        <div className="card !p-4"><p className="text-xs text-mute">Average recall estimate</p><p className="mt-1 text-2xl font-semibold text-ink">{average === null ? '—' : average + '%'}</p></div>
      </section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><Repeat2 className="h-4 w-4 text-forest-700" /><h2 className="text-base font-semibold text-ink">{filter === 'due' ? 'Due now' : 'All syllabus topics'}</h2></div><div className="inline-flex rounded-xl border border-border bg-white p-1"><button type="button" aria-pressed={filter === 'due'} onClick={() => setFilter('due')} className={'rounded-lg px-3 py-1.5 text-xs font-medium ' + (filter === 'due' ? 'bg-forest-700 text-white' : 'text-mute hover:bg-forest-50')}>Due ({due.length})</button><button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')} className={'rounded-lg px-3 py-1.5 text-xs font-medium ' + (filter === 'all' ? 'bg-forest-700 text-white' : 'text-mute hover:bg-forest-50')}>All topics</button></div></div>
      {loading ? <div className="flex min-h-64 items-center justify-center"><Spinner size="h-8 w-8" /></div>
        : error ? <section role="alert" className="rounded-xl border border-error-light bg-error-light/50 p-4 text-sm text-error-text">{error}<Button className="ml-3" variant="secondary" onClick={load}>Retry</Button></section>
          : !records.length ? <EmptyState title="Add syllabus topics to start revision" subtitle="Your review list is built from your own course outlines. Quiz results will help estimate which topics need more practice." action={{ label: 'Open syllabus', onClick: () => { window.location.href = '/syllabus'; } }} icon={<BookOpen className="h-10 w-10 text-forest-700" />} />
            : !visible.length ? <EmptyState title="Nothing due right now" subtitle="Your next reviews will appear here when their schedule arrives. You can still inspect all topics." action={{ label: 'View all topics', onClick: () => setFilter('all') }} icon={<CheckCircle2 className="h-10 w-10 text-success-text" />} />
              : <div className={layout === 'grid' ? 'grid items-stretch gap-3 sm:grid-cols-2 xl:grid-cols-3' : 'space-y-2'}>{visible.map((record) => <article key={record._id} className={'flex min-w-0 flex-col border border-border bg-[var(--surface)] p-4 sm:p-5 ' + (layout === 'grid' ? 'h-full rounded-xl shadow-sm' : 'rounded-lg')}><div className="flex min-w-0 items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--background)] text-forest-700"><BookOpen className="h-4 w-4" /></div><div className="min-w-0 flex-1"><div className="mb-1 flex flex-wrap items-center gap-2"><h3 className="break-words text-sm font-semibold leading-5 text-ink">{record.topic}</h3><Badge variant={record.isWeak ? 'warning' : record.quizAttempts ? 'success' : 'default'}>{record.confidenceLabel}</Badge></div><p className="text-xs text-mute">{record.course?.title || 'Course'}{record.course?.code ? ' · ' + record.course.code : ''}</p><div className="mt-3 flex items-center gap-3">{record.quizAttempts > 0 ? <><div className="max-w-36 flex-1"><ProgressBar percentage={record.confidence} /></div><span className="text-[11px] text-mute">{record.confidence}% recall</span></> : <span className="text-[11px] text-mute">No quiz score yet</span>}</div><p className="mt-2 flex flex-wrap items-center gap-1 text-[11px] text-mute"><Clock3 className="h-3.5 w-3.5" />{record.lastReviewedAt ? 'Last reviewed ' + new Date(record.lastReviewedAt).toLocaleDateString() : 'Not reviewed'} · Next {new Date(record.nextReviewAt).toLocaleDateString()}</p></div></div>
                <div className="mt-4 border-t border-border pt-3"><Link to={`/quizzes?courseId=${record.course?._id || ''}&topicId=${record.topicId}`} className="btn-secondary inline-flex min-h-9 items-center gap-2 !px-3 !py-2 text-xs"><Sparkles className="h-3.5 w-3.5" />Study, then take topic test</Link>{record.isDue && <><p className="mb-2 mt-3 flex items-center gap-1.5 text-xs font-medium text-ink"><Sparkles className="h-3.5 w-3.5 text-forest-700" />How well could you recall this?</p><div className="flex flex-wrap gap-2">{grades.map((grade) => <Button key={grade.value} variant={grade.value === 'good' ? 'primary' : 'secondary'} disabled={activeId === record._id} onClick={() => markReviewed(record, grade.value)}>{grade.label}</Button>)}</div></>}</div></article>)}</div>}
    </div>
  );
}
