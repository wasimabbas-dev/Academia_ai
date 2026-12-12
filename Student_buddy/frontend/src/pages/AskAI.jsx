import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ragAPI } from '../api/rag';
import { useCourses } from '../hooks/useCourses';
import { useMaterials } from '../hooks/useMaterials';
import { Spinner } from '../components/ui/Spinner';
import { useToast } from '../components/ui/Toast';
import SourceCitation from '../components/domain/SourceCitation';
import { confidenceLabel, formatTime, validateQuestion } from '../lib/askHelpers';
import { ArrowUp, BookOpen, Bot, FileText, LoaderCircle, MessageSquareText, Paperclip, Sparkles, UserRound } from 'lucide-react';

const SUGGESTIONS = [
  'Explain the main idea in simple terms.',
  'Summarize the key points.',
  'Make a short practice question about this topic.',
];

function toChatMessages(history = []) {
  return [...history].reverse().flatMap((item) => [
    { id: `q-${item._id}`, role: 'user', content: item.question, createdAt: item.createdAt },
    { id: `a-${item._id}`, role: 'assistant', content: item.answer || '', sources: (item.sources || []).map((source, index) => ({ ...source, index: source.index || index + 1 })), confidence: item.confidence, isNotFound: item.isNotFound, createdAt: item.createdAt },
  ]);
}

export default function AskAI() {
  const { data: courses = [], loading: coursesLoading } = useCourses();
  const { data: materials = [], loading: materialsLoading } = useMaterials();
  const { addToast } = useToast();
  const [mode, setMode] = useState('general');
  const [courseId, setCourseId] = useState('');
  const [selectedMaterialIds, setSelectedMaterialIds] = useState([]);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [isAsking, setIsAsking] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const messagesRef = useRef(null);
  const textareaRef = useRef(null);

  const courseMaterials = useMemo(() => materials.filter((material) => (material.course?._id || material.course) === courseId), [materials, courseId]);
  const selectedCourse = courses.find((course) => course._id === courseId);
  const hasAllMaterials = courseMaterials.length > 0 && courseMaterials.every((material) => selectedMaterialIds.includes(material._id));

  useEffect(() => {
    if (courses.length && !courseId) setCourseId(courses[0]._id);
  }, [courses, courseId]);

  useEffect(() => {
    const allowedIds = new Set(courseMaterials.map((material) => material._id));
    setSelectedMaterialIds((current) => {
      const stillSelected = current.filter((id) => allowedIds.has(id));
      return stillSelected.length ? stillSelected : [...allowedIds];
    });
  }, [courseId, courseMaterials]);

  const refreshHistory = useCallback(async (targetId) => {
    setHistoryLoading(true);
    setHistoryError('');
    try {
      const { data } = await ragAPI.history({ courseId: targetId, limit: 30 });
      setMessages(toChatMessages(data.history || []));
    } catch (err) {
      setHistoryError(err.response?.data?.message || 'Recent course questions could not be loaded.');
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (mode !== 'course' || !courseId) return undefined;
    let active = true;
    setHistoryLoading(true);
    setHistoryError('');
    ragAPI.history({ courseId, limit: 30 })
      .then(({ data }) => { if (active) setMessages(toChatMessages(data.history || [])); })
      .catch((err) => { if (active) setHistoryError(err.response?.data?.message || 'Recent course questions could not be loaded.'); })
      .finally(() => { if (active) setHistoryLoading(false); });
    return () => { active = false; };
  }, [mode, courseId]);

  useEffect(() => {
    const viewport = messagesRef.current;
    if (!viewport) return;
    viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
  }, [messages, historyLoading]);

  const sendQuestion = async (event, overrideText) => {
    event?.preventDefault();
    const text = (overrideText ?? question).trim();
    const targetCourseId = mode === 'course' ? courseId : '';
    const validation = validateQuestion(mode, text, targetCourseId);
    if (!validation.ok) { addToast(validation.error, 'error'); return; }
    if (mode === 'course' && !courseMaterials.length) {
      addToast('Upload a PDF to this course before asking about its materials.', 'warning');
      return;
    }
    if (mode === 'course' && selectedMaterialIds.length === 0) {
      addToast('Select at least one course material.', 'warning');
      return;
    }

    const userMessage = { id: `local-q-${Date.now()}`, role: 'user', content: text, createdAt: new Date().toISOString() };
    const pendingId = `local-a-${Date.now()}`;
    setMessages((current) => [...current, userMessage, { id: pendingId, role: 'assistant', content: '', loading: true, createdAt: new Date().toISOString() }]);
    setQuestion('');
    setIsAsking(true);
    try {
      const { data } = await ragAPI.ask({ question: text, ...(mode === 'course' ? { courseId, materialIds: selectedMaterialIds } : {}) });
      const answerMessage = { id: pendingId, role: 'assistant', content: data.answer, sources: data.sources || [], confidence: data.confidence, isNotFound: data.isNotFound, createdAt: new Date().toISOString() };
      setMessages((current) => current.map((message) => message.id === pendingId ? answerMessage : message));
      if (mode === 'course') await refreshHistory(courseId);
    } catch (err) {
      const message = err.response?.data?.message || 'I could not get an answer right now. Please try again.';
      setMessages((current) => current.map((item) => item.id === pendingId ? { ...item, loading: false, content: message, isError: true } : item));
      addToast(message, 'error');
    } finally {
      setIsAsking(false);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setMessages([]);
    setHistoryError('');
  };

  const toggleMaterial = (id) => setSelectedMaterialIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const setAllMaterials = () => setSelectedMaterialIds(hasAllMaterials ? [] : courseMaterials.map((material) => material._id));
  const loading = coursesLoading || materialsLoading;

  return (
    <div className="ask-ai-page page-container max-w-[1320px] pb-8 xl:flex xl:h-full xl:min-h-0 xl:flex-col xl:overflow-hidden xl:!py-4">
      <header className="mb-6 xl:mb-3">
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-500">Study assistant</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">Ask AI</h1>
        <p className="mt-1.5 text-sm text-mute">Choose a general explanation or ask from your own course PDFs.</p>
      </header>

      <div className="mb-5 inline-flex self-start rounded-xl border border-border bg-white p-1 shadow-sm xl:mb-3" role="group" aria-label="Choose answer source">
        <button type="button" aria-pressed={mode === 'general'} onClick={() => switchMode('general')} className={`rounded-lg px-4 py-2 text-sm transition ${mode === 'general' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}><span className="inline-flex items-center gap-2"><Sparkles className="w-4 h-4" />General AI</span></button>
        <button type="button" aria-pressed={mode === 'course'} onClick={() => switchMode('course')} className={`rounded-lg px-4 py-2 text-sm transition ${mode === 'course' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}><span className="inline-flex items-center gap-2"><BookOpen className="w-4 h-4" />My course materials</span></button>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-stretch xl:gap-4 xl:overflow-hidden">
        <section className="flex h-[68dvh] min-h-[420px] flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-card xl:h-full xl:min-h-0" aria-label="AI conversation">
          <div className="flex items-center gap-3 border-b border-border px-5 py-4 sm:px-6">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><Bot className="w-[18px] h-[18px]" /></span>
            <div className="min-w-0 flex-1"><p className="text-sm font-medium text-ink">{mode === 'general' ? 'General study help' : selectedCourse?.title || 'Choose a course'}</p><p className="mt-0.5 text-xs text-mute">{mode === 'general' ? 'Answers from general knowledge' : `${selectedMaterialIds.length} selected source${selectedMaterialIds.length === 1 ? '' : 's'}`}</p></div>
            {isAsking && <span className="inline-flex items-center gap-1.5 text-xs text-mute"><LoaderCircle className="w-3.5 h-3.5 animate-spin" />Thinking</span>}
          </div>

          <div ref={messagesRef} className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6">
            {historyError && mode === 'course' && <div role="status" className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">{historyError}</div>}
            {(historyLoading || loading) && messages.length === 0 ? <div className="flex h-64 items-center justify-center"><Spinner size="w-7 h-7" /></div> : null}
            {!historyLoading && !loading && messages.length === 0 && <div className="mx-auto flex max-w-lg flex-col items-center py-10 text-center sm:py-14">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><MessageSquareText className="w-6 h-6" /></span>
              <h2 className="mt-4 text-lg font-medium text-ink">{mode === 'general' ? 'What are you studying today?' : courseId ? 'Ask about the selected course' : 'Choose a course to get started'}</h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-mute">{mode === 'general' ? 'Ask for a concept explanation, a summary or help breaking down a difficult topic.' : 'Answers use the selected PDF materials and show the matching page references.'}</p>
              <div className="mt-6 grid w-full gap-2">
                {SUGGESTIONS.map((suggestion) => <button key={suggestion} type="button" onClick={() => { setQuestion(suggestion); textareaRef.current?.focus(); }} className="rounded-xl border border-border px-4 py-3 text-left text-sm text-slate-600 transition hover:border-blue-200 hover:bg-blue-50/50 hover:text-ink">{suggestion}</button>)}
              </div>
            </div>}

            {messages.map((message) => {
              const isUser = message.role === 'user';
              const confidence = confidenceLabel(message.confidence, message.isNotFound);
              return <div key={message.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                {!isUser && <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600"><Bot className="w-4 h-4" /></span>}
                <div className={`max-w-[88%] min-w-0 ${isUser ? 'order-first' : ''}`}>
                  <div className={`rounded-2xl px-4 py-3 text-sm leading-6 ${isUser ? 'rounded-tr-md bg-blue-600 text-white' : message.isError ? 'border border-rose-200 bg-rose-50 text-rose-800' : 'rounded-tl-md border border-slate-100 bg-slate-50 text-slate-800'}`}>
                    {message.loading ? <span className="inline-flex items-center gap-2 text-mute"><LoaderCircle className="w-4 h-4 animate-spin" />Looking through your study context…</span> : <span className="whitespace-pre-wrap break-words">{message.content}</span>}
                  </div>
                  {!isUser && !message.loading && !message.isError && message.sources?.length > 0 && <div className="mt-3"><div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-600"><Paperclip className="w-3.5 h-3.5" />Sources used in this answer</div>{message.sources.map((source, index) => <SourceCitation key={`${source.index}-${source.fileName}-${index}`} source={source} />)}</div>}
                  {!isUser && !message.loading && !message.isError && mode === 'course' && <p className="mt-2 text-[11px] text-mute">{confidence.label}</p>}
                  <p className={`mt-1 text-[10px] text-mute ${isUser ? 'text-right' : ''}`}>{formatTime(message.createdAt)}</p>
                </div>
                {isUser && <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700"><UserRound className="w-4 h-4" /></span>}
              </div>;
            })}
          </div>

          <form onSubmit={(event) => sendQuestion(event)} className="border-t border-border bg-white p-3 sm:p-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-2 focus-within:border-blue-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-50">
              <label htmlFor="ask-question" className="sr-only">Your question</label>
              <textarea ref={textareaRef} id="ask-question" value={question} onChange={(event) => setQuestion(event.target.value.slice(0, 2000))} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendQuestion(event); } }} rows={2} maxLength={2000} placeholder={mode === 'general' ? 'Ask a study question…' : 'Ask something from your course materials…'} className="max-h-40 min-h-[54px] w-full resize-y border-0 bg-transparent px-2 py-2 text-sm leading-6 text-ink outline-none placeholder:text-slate-400 focus:ring-0" />
              <div className="flex items-center justify-between gap-2 px-1 pb-1">
                <span className="text-[11px] text-mute">Enter to send · Shift+Enter for a new line · {question.length}/2000</span>
                <button type="submit" disabled={isAsking || !question.trim()} aria-label="Send question" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"><ArrowUp className="w-4 h-4" /></button>
              </div>
            </div>
          </form>
        </section>

        <aside className="space-y-4 xl:min-h-0 xl:overflow-y-auto xl:overscroll-contain">
          {mode === 'course' ? <section className="rounded-2xl border border-border bg-white p-5">
            <div className="mb-4"><h2 className="text-sm font-semibold text-ink">Answer from</h2><p className="mt-1 text-xs text-mute">Choose a course and its source PDFs.</p></div>
            <label htmlFor="ask-course" className="mb-1.5 block text-xs font-medium text-slate-600">Course</label>
            <select id="ask-course" value={courseId} onChange={(event) => { setCourseId(event.target.value); setMessages([]); }} className="input-field !py-2.5" disabled={coursesLoading || !courses.length}>
              {!courses.length && <option value="">No courses yet</option>}
              {courses.map((course) => <option key={course._id} value={course._id}>{course.title}{course.code ? ` · ${course.code}` : ''}</option>)}
            </select>
            <div className="mt-5 flex items-center justify-between gap-2"><p className="text-xs font-medium text-slate-600">PDF materials</p>{courseMaterials.length > 0 && <button type="button" onClick={setAllMaterials} className="text-xs font-medium text-forest-700 hover:underline">{hasAllMaterials ? 'Clear all' : 'Select all'}</button>}</div>
            {materialsLoading ? <div className="flex justify-center py-6"><Spinner size="w-5 h-5" /></div> : courseMaterials.length ? <div className="mt-2 max-h-64 space-y-1 overflow-y-auto">
              {courseMaterials.map((material) => <label key={material._id} className="flex cursor-pointer items-start gap-2.5 rounded-lg p-2.5 hover:bg-slate-50"><input type="checkbox" checked={selectedMaterialIds.includes(material._id)} onChange={() => toggleMaterial(material._id)} className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" /><span className="min-w-0"><span className="block break-words text-xs font-medium text-slate-700">{material.fileName}</span><span className="mt-1 block text-[10px] text-mute">{material.pageCount || 0} pages</span></span></label>)}
            </div> : <div className="mt-3 rounded-xl bg-slate-50 p-3"><p className="text-xs leading-5 text-mute">No PDFs are linked to this course yet.</p><Link to="/materials/upload" className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-forest-700 hover:underline">Upload a PDF<FileText className="w-3.5 h-3.5" /></Link></div>}
            {courseMaterials.length > 0 && <p className="mt-3 text-[11px] leading-5 text-mute">Only selected materials are searched. References show the file and page used.</p>}
          </section> : <section className="rounded-2xl border border-border bg-white p-5">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><Sparkles className="w-4 h-4" /></div>
            <h2 className="text-sm font-semibold text-ink">General AI</h2>
            <p className="mt-1 text-xs leading-5 text-mute">This mode answers from general knowledge. It does not search or cite your uploaded files.</p>
            <button type="button" onClick={() => switchMode('course')} className="mt-4 text-xs font-medium text-forest-700 hover:underline">Ask from a course instead</button>
          </section>}
          <section className="rounded-2xl border border-border bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-medium text-ink"><BookOpen className="w-4 h-4 text-slate-500" />{mode === 'course' ? 'Course answers' : 'Study prompts'}</div>
            <p className="mt-2 text-xs leading-5 text-mute">{mode === 'course' ? 'Course mode uses the selected files as evidence and shows only the source passages referenced in the response.' : 'Ask for a worked explanation, a comparison, a short summary or a few revision questions.'}</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
