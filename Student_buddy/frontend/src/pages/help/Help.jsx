import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, BarChart3, Bell, BookOpen, CalendarCheck2, CalendarDays, CircleHelp, FileText, GraduationCap, LifeBuoy, MessageSquareText, Send, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Spinner, useToast } from '../../components/ui';
import { supportAPI } from '../../api/support';

export default function Help() {
  const [issues, setIssues] = useState([]);
  const [category, setCategory] = useState('bug');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const { addToast } = useToast();
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const result = await supportAPI.listMine(); setIssues(result.data || []); }
    catch (err) { setError(err.response?.data?.message || 'Your support history could not be loaded.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const submit = async (event) => {
    event.preventDefault(); setSending(true);
    try {
      await supportAPI.create({ category, subject, message });
      setSubject(''); setMessage(''); await load(); addToast('Your report was sent to the support queue.', 'success');
    } catch (err) { addToast(err.response?.data?.message || 'Could not send your report.', 'error'); }
    finally { setSending(false); }
  };
  return <div className="page-container max-w-5xl">
    <header className="page-header"><div><p className="text-xs font-medium uppercase tracking-[0.12em] text-mute">Support</p><h1 className="page-title mt-1">Help &amp; feedback</h1><p className="page-description">Report a problem, ask about your account, or suggest an improvement.</p></div></header>
    <section className="mb-5 rounded-2xl border border-border bg-[var(--surface)] p-5 shadow-card sm:p-6" aria-labelledby="getting-started-title">
      <div className="mb-4"><p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest-700">Quick start</p><h2 id="getting-started-title" className="mt-1 text-lg font-semibold text-ink">How to use Academia AI</h2><p className="mt-1 text-sm text-mute">Follow these steps to set up your study workspace and use its main tools.</p></div>
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { title: '1. Add your courses', text: 'Create a course first. Courses connect your timetable, syllabus, tasks, materials and quizzes.', href: '/courses', label: 'Open Courses', Icon: BookOpen },
          { title: '2. Organize your week', text: 'Add class days and times in Timetable. Add deadlines and exams under Assignments & exams.', href: '/timetable', label: 'Open Timetable', Icon: CalendarDays },
          { title: '3. Map your topics', text: 'Choose a course in Syllabus, add its topics, mark what you finish and save your changes.', href: '/syllabus', label: 'Open Syllabus', Icon: FileText },
          { title: '4. Add study material', text: 'Upload a text-based PDF and link it to a course so you can preview it and ask questions about it.', href: '/materials', label: 'Open Materials', Icon: FileText },
          { title: '5. Study with AI', text: 'In Ask AI, choose General for broad questions or Course for answers grounded in selected course PDFs.', href: '/ask', label: 'Open Ask AI', Icon: Sparkles },
          { title: '6. Practice and review', text: 'Generate a quiz from your course, choose whether to start, then use results and Revision Center to review topics.', href: '/quizzes', label: 'Open Quizzes', Icon: GraduationCap },
          { title: '7. Plan and track', text: 'Build a weekly plan from your topics and deadlines. Check study activity in Progress reports.', href: '/study-planner', label: 'Open Study Planner', Icon: CalendarCheck2 },
          { title: '8. Check updates', text: 'Use Notifications for in-app deadline, study-session and revision reminders. Update appearance and preferences in Settings.', href: '/notifications', label: 'Open Notifications', Icon: Bell },
          { title: '9. Review your dashboard', text: 'Return to Dashboard for a summary of courses, open tasks, quiz performance and upcoming classes.', href: '/', label: 'Open Dashboard', Icon: BarChart3 },
        ].map(({ title, text, href, label, Icon }) => <li key={href} className="flex min-w-0 items-start gap-3 rounded-lg border border-border bg-[var(--background)] p-3.5 sm:p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--surface)] text-forest-800"><Icon className="h-4 w-4" /></span><div className="min-w-0 flex-1"><h3 className="text-sm font-semibold text-ink">{title}</h3><p className="mt-1 text-xs leading-5 text-mute">{text}</p>
          <Link to={href} className="mt-2 inline-flex min-h-8 items-center gap-1 text-xs font-medium text-forest-800 hover:underline">{label}<ArrowRight className="h-3.5 w-3.5" /></Link></div>
        </li>)}
      </ol>
    </section>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,.9fr)]">
      <section className="card !p-5 sm:!p-6"><div className="mb-5 flex items-center gap-2"><MessageSquareText className="h-4 w-4 text-forest-700" /><h2 className="text-sm font-semibold text-ink">Send a support report</h2></div><form onSubmit={submit} className="space-y-4"><div><label className="field-label" htmlFor="support-category">Category</label><select id="support-category" value={category} onChange={(event) => setCategory(event.target.value)} className="input-field"><option value="bug">Report a bug</option><option value="account">Account help</option><option value="ai-answer">AI answer or citation</option><option value="suggestion">Suggest a feature</option><option value="other">Other</option></select></div><div><label className="field-label" htmlFor="support-subject">Subject</label><input id="support-subject" value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={120} required className="input-field" placeholder="A short description" /></div><div><label className="field-label" htmlFor="support-message">Details</label><textarea id="support-message" value={message} onChange={(event) => setMessage(event.target.value)} minLength={10} maxLength={3000} rows={6} required className="input-field resize-y" placeholder="Tell us what happened and what you expected." /><p className="mt-1 text-right text-[10px] text-mute">{message.length}/3000</p></div><Button type="submit" disabled={sending || !subject.trim() || message.trim().length < 10}>{sending ? <><Spinner size="h-4 w-4" />Sending…</> : <><Send className="mr-2 h-4 w-4" />Send report</>}</Button></form></section>
      <section className="space-y-4"><div className="card !p-5"><div className="mb-3 flex items-center gap-2"><CircleHelp className="h-4 w-4 text-forest-700" /><h2 className="text-sm font-semibold text-ink">Quick guidance</h2></div><ul className="space-y-3 text-sm leading-5 text-mute"><li><span className="font-medium text-ink">Course answers:</span> select the relevant PDFs in Ask AI; page references come from extracted PDF text.</li><li><span className="font-medium text-ink">Scanned slides:</span> image-only PDFs need OCR, which is not yet enabled.</li><li><span className="font-medium text-ink">Study data:</span> progress and revision indicators use your recorded tasks, quiz results and syllabus.</li><li><span className="font-medium text-ink">Password:</span> signed-in users can change a password in Settings.</li></ul></div>
        <div className="card !p-5"><div className="mb-3 flex items-center gap-2"><LifeBuoy className="h-4 w-4 text-forest-700" /><h2 className="text-sm font-semibold text-ink">Your reports</h2></div>{loading ? <div className="flex justify-center py-5"><Spinner /></div> : error ? <p role="alert" className="text-xs text-error-text">{error}</p> : issues.length ? <div className="space-y-2">{issues.slice(0, 8).map((issue) => <article key={issue._id} className="rounded-xl border border-border p-3"><div className="flex items-start justify-between gap-2"><h3 className="text-xs font-medium text-ink">{issue.subject}</h3><span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] capitalize text-slate-600">{issue.status}</span></div><p className="mt-1 line-clamp-2 text-[11px] leading-4 text-mute">{issue.message}</p><p className="mt-2 text-[10px] text-mute">{new Date(issue.createdAt).toLocaleDateString()}</p></article>)}</div> : <p className="text-xs leading-5 text-mute">No reports yet. Submitted issues appear here so you can follow their status.</p>}</div>
      </section>
    </div>
  </div>;
}
