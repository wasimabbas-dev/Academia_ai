import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ragAPI } from '../../api/rag';
import { materialAPI } from '../../api/materials';
import { useCourses } from '../../hooks/useCourses';
import { useMaterials } from '../../hooks/useMaterials';
import { Spinner } from '../../components/ui/Spinner';
import { Modal } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import SourceCitation from '../../components/domain/SourceCitation';
import { confidenceLabel, formatTime, validateQuestion } from '../../lib/askHelpers';
import { ArrowUp, BookOpen, Bot, Check, Copy, Download, FileText, History, LoaderCircle, Paperclip, Sparkles, UserRound, X } from 'lucide-react';

function AnswerText({ content = '' }) {
  const inline = (text) => text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={index}>{part.slice(2, -2)}</strong> : part);
  const blocks = String(content).split(/\n\s*\n/).filter(Boolean);
  const hasTitle = /^\s*(?:#{1,6}\s|\*\*[^*]+\*\*)/.test(content);
  return <div className="space-y-3 break-words leading-7">
    {!hasTitle && <h3 className="text-base font-bold text-ink">Answer</h3>}
    {blocks.flatMap(block => block.split('\n')).filter(line => line.trim()).map((line, index) => {
      const heading = line.match(/^#{1,6}\s+(.+)$/);
      if (heading) return <h3 key={index} className="text-base font-bold text-ink">{inline(heading[1])}</h3>;
      const text = line.replace(/^\s*[-*]\s+/, '').replace(/\s+\[\d+\]$/, '');
      return <p key={index} className="whitespace-pre-wrap">{inline(text)}</p>;
    })}
  </div>;
}

function toChatMessages(history = []) {
  return [...history].reverse().flatMap((item) => [
    { id: `q-${item._id}`, role: 'user', content: item.question, createdAt: item.createdAt },
    { id: `a-${item._id}`, role: 'assistant', content: item.answer || '', sources: (item.sources || []).map((source, index) => ({ ...source, index: source.index || index + 1 })), confidence: item.confidence, isNotFound: item.isNotFound, createdAt: item.createdAt },
  ]);
}

export default function AskAI() {
  const { data: courses = [], loading: coursesLoading } = useCourses();
  const { data: materials = [], loading: materialsLoading, refetch: refetchMaterials } = useMaterials();
  const { addToast } = useToast();
  const [mode, setMode] = useState('general');
  const [courseId, setCourseId] = useState('');
  const [selectedMaterialIds, setSelectedMaterialIds] = useState([]);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [isAsking, setIsAsking] = useState(false);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [attachedFile, setAttachedFile] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [recentChats, setRecentChats] = useState([]);
  const [recentOpen, setRecentOpen] = useState(false);
  const [recentLoading, setRecentLoading] = useState(false);
  const messagesRef = useRef(null);
  const attachmentInputRef = useRef(null);
  const questionInputRef = useRef(null);
  const skipHistoryRef = useRef(false);

  const courseMaterials = useMemo(() => materials.filter((material) => (material.course?._id || material.course) === courseId), [materials, courseId]);
  const selectedCourse = courses.find((course) => course._id === courseId);
  const hasAllMaterials = courseMaterials.length > 0 && courseMaterials.every((material) => selectedMaterialIds.includes(material._id));

  useEffect(() => {
    if (mode === 'course' && courses.length && !courses.some(course => course._id === courseId)) {
      setCourseId(courses[0]._id);
    }
  }, [mode, courses, courseId]);

  const refreshRecentChats = useCallback(async () => {
    setRecentLoading(true);
    try {
      const { data } = await ragAPI.history({ limit: 50 });
      setRecentChats(data.history || []);
    } catch {
      setRecentChats([]);
    } finally {
      setRecentLoading(false);
    }
  }, []);

  useEffect(() => { refreshRecentChats(); }, [refreshRecentChats]);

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
    if (skipHistoryRef.current) { skipHistoryRef.current = false; return undefined; }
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
    if (questionInputRef.current) questionInputRef.current.style.height = '44px';
    setIsAsking(true);
    try {
      const { data } = await ragAPI.ask({ question: text, ...(mode === 'course' ? { courseId, materialIds: selectedMaterialIds } : {}) });
      const answerMessage = { id: pendingId, role: 'assistant', content: data.answer, sources: data.sources || [], confidence: data.confidence, isNotFound: data.isNotFound, createdAt: new Date().toISOString() };
      setMessages((current) => current.map((message) => message.id === pendingId ? answerMessage : message));
      if (mode === 'course') await refreshHistory(courseId);
      refreshRecentChats();
    } catch (err) {
      const message = err.response?.data?.message || 'I could not get an answer right now. Please try again.';
      setMessages((current) => current.map((item) => item.id === pendingId ? { ...item, loading: false, content: message, isError: true } : item));
      addToast(message, 'error');
    } finally {
      setIsAsking(false);
    }
  };

  const uploadCourseAttachment = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (mode !== 'course' || !courseId) {
      addToast('Choose a course before attaching a PDF.', 'warning');
      return;
    }
    if (!/\.(pdf|docx|png|jpe?g|webp)$/i.test(file.name)) {
      addToast('Choose a PDF, DOCX or image file.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('Files must be 5 MB or smaller.', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('course', courseId);
    setUploadingAttachment(true);
    try {
      const { data } = await materialAPI.upload(formData);
      await refetchMaterials();
      if (data.materialId) setSelectedMaterialIds((current) => [...new Set([...current, data.materialId])]);
      setAttachedFile({ courseId, name: data.fileName || file.name, id: data.materialId });
      addToast(`Material added to ${selectedCourse?.title || 'this course'} and selected for course questions.`, 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not upload this material.', 'error');
    } finally {
      setUploadingAttachment(false);
    }
  };

  const copyAnswer = async (content) => {
    try {
      await navigator.clipboard.writeText(content);
      addToast('Answer copied.', 'success');
    } catch {
      addToast('Clipboard access is unavailable in this browser.', 'error');
    }
  };

  const exportConversation = () => {
    const transcript = messages.filter((message) => !message.loading && !message.isError);
    if (!transcript.length) return;
    const escapeHtml = (value) => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      addToast('Allow pop-ups to export this conversation.', 'warning');
      return;
    }
    const title = mode === 'course' ? `${selectedCourse?.title || 'Course'} · Ask AI` : 'Ask AI conversation';
    const turns = transcript.map((message) => `<article><h2>${message.role === 'user' ? 'You' : 'Academia AI'}</h2><p>${escapeHtml(message.content)}</p>${message.sources?.length ? `<small>Sources: ${message.sources.map((source) => escapeHtml(`${source.fileName || 'Study material'}, page ${source.page || '?'}`)).join(' · ')}</small>` : ''}</article>`).join('');
    printWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{font:15px/1.65 system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 24px;color:#172033}h1{font-size:22px}article{padding:14px 0;border-bottom:1px solid #dbe2ea;break-inside:avoid}h2{font-size:13px;color:#3156a8}p{white-space:pre-wrap;margin:4px 0}small{color:#64748b}@media print{body{margin:0 auto}}</style></head><body><h1>${escapeHtml(title)}</h1><p>Exported ${new Date().toLocaleString()}</p>${turns}</body></html>`);
    printWindow.document.close();
    window.setTimeout(() => printWindow.print(), 250);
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
    <div className="ask-ai-page page-container !flex !h-full !min-h-0 !flex-col !overflow-hidden !py-3 sm:!py-4 xl:max-w-[1320px] xl:!py-4">
      <header className="mb-3 flex shrink-0 flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-500">Study assistant</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink sm:text-[28px]">Ask AI</h1>
          <p className="mt-1 text-sm text-mute">Ask a general question or use your course materials.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Question mode" className="inline-flex rounded-xl border border-border bg-[var(--surface)] p-1">
            {[['general', 'General', Sparkles], ['course', 'Course', BookOpen]].map(([value, label, Icon]) => <button key={value} type="button" aria-pressed={mode === value} onClick={() => { if (mode !== value) switchMode(value); }} className={'inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium ' + (mode === value ? 'bg-blue-700 text-white' : 'text-mute hover:text-ink')}><Icon className="h-4 w-4" />{label}</button>)}
          </div>
          <button type="button" onClick={() => { setRecentOpen(true); refreshRecentChats(); }} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-[var(--surface)] px-3 text-xs font-medium text-ink hover:bg-[var(--background)]"><History className="h-4 w-4" /><span className="hidden sm:inline">Recent chats</span><span className="sm:hidden">Recent</span></button>
        </div>
      </header>
      <div className={'grid min-h-0 flex-1 grid-cols-1 items-stretch gap-2 overflow-hidden xl:grid-rows-1 xl:gap-4 ' + (mode === 'course' ? 'grid-rows-[auto_minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_320px]' : 'grid-rows-[minmax(0,1fr)] xl:grid-cols-1')}>
        {mode === 'course' && <aside className="order-1 max-h-[22dvh] min-w-0 overflow-y-auto overscroll-contain rounded-2xl border border-border bg-white p-3 shadow-card sm:p-4 xl:order-2 xl:max-h-none xl:min-h-0 xl:p-5">
          <div className="mb-2 xl:mb-3"><h2 className="text-sm font-semibold text-ink">Choose a course</h2><p className="mt-1 text-xs text-mute">Questions use the PDFs linked to this course.</p></div>
          {courses.length ? <>
            <p className="mb-1.5 text-xs font-medium text-slate-600">Select a course</p>
            <div className="-mx-1 flex gap-2 overflow-x-auto overscroll-x-contain px-1 pb-1 xl:flex-wrap" role="group" aria-label="Select a course" aria-busy={coursesLoading}>
              {courses.map((course) => <button key={course._id} type="button" aria-pressed={courseId === course._id} onClick={() => { setCourseId(course._id); setMessages([]); }} className={'min-h-10 max-w-[220px] shrink-0 truncate rounded-full border px-3 text-xs font-medium transition ' + (courseId === course._id ? 'border-blue-700 bg-blue-700 text-white shadow-sm' : 'border-border bg-white text-slate-700 hover:border-blue-300 hover:text-blue-800')}>{course.title}{course.code ? ` · ${course.code}` : ''}</button>)}
            </div>
            {courseId && <>
              <button type="button" onClick={() => attachmentInputRef.current?.click()} disabled={uploadingAttachment || isAsking} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl border border-blue-300 px-3 text-xs font-medium text-blue-700 disabled:opacity-50">
                <Paperclip className="h-4 w-4" />{uploadingAttachment ? 'Uploading material…' : 'Upload to this course'}
              </button>
              <div className="mt-4 flex items-center justify-between gap-2"><p className="text-xs font-medium text-slate-600">Course PDFs</p>{courseMaterials.length > 1 && <button type="button" onClick={setAllMaterials} className="min-h-10 rounded-lg px-2 text-xs font-medium text-forest-700 hover:bg-forest-50">{hasAllMaterials ? 'Clear' : 'Select all'}</button>}</div>
              {materialsLoading ? <div className="flex justify-center py-5"><Spinner size="w-5 h-5" /></div> : courseMaterials.length ? <div className="mt-1 max-h-48 space-y-1 overflow-y-auto overscroll-contain">
                {courseMaterials.map((material) => <label key={material._id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 hover:bg-slate-50"><input type="checkbox" checked={selectedMaterialIds.includes(material._id)} onChange={() => toggleMaterial(material._id)} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" /><FileText className="h-4 w-4 shrink-0 text-blue-700" /><span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium text-slate-700">{material.fileName}</span><span className="text-[10px] text-mute">{material.pageCount || 0} pages</span></span></label>)}
              </div> : <p className="mt-2 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-mute">No PDFs yet. Attach one in the message box to add it to this course.</p>}
            </>}
          </> : <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs leading-5 text-mute">Add a course before asking questions from course materials.</p><Link to="/courses" className="mt-2 inline-flex min-h-10 items-center gap-1 text-xs font-medium text-forest-700 hover:underline">Open Courses<BookOpen className="h-3.5 w-3.5" /></Link></div>}
        </aside>}

        <section className={`${mode === 'course' ? 'order-2' : 'order-1'} flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-card xl:order-1 xl:h-full`} aria-label="AI conversation">
          <div className="flex shrink-0 items-center gap-3 border-b border-border px-3 py-2.5 sm:px-5 sm:py-3 xl:px-6 xl:py-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><Bot className="w-[18px] h-[18px]" /></span>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{mode === 'general' ? 'General question' : selectedCourse?.title || 'Choose a course'}</p><p className="mt-0.5 text-xs text-mute">{mode === 'general' ? 'Ask anything' : `${selectedMaterialIds.length} PDF${selectedMaterialIds.length === 1 ? '' : 's'} selected`}</p></div>
            {messages.some((message) => !message.loading && !message.isError) && <button type="button" onClick={exportConversation} className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl px-2 text-xs font-medium text-blue-700 hover:bg-blue-50" aria-label="Export conversation as PDF"><Download className="h-4 w-4" /><span className="hidden sm:inline">Export</span></button>}
            {isAsking && <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-mute"><LoaderCircle className="w-3.5 h-3.5 animate-spin" />Thinking</span>}
          </div>

          <div ref={messagesRef} className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-3 py-4 sm:px-6 sm:py-6">
            {historyError && mode === 'course' && <div role="status" className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">{historyError}</div>}
            {(historyLoading || loading) && messages.length === 0 ? <div className="flex h-64 items-center justify-center"><Spinner size="w-7 h-7" /></div> : null}
            {!historyLoading && !loading && messages.length === 0 && <div className="mx-auto flex max-w-sm flex-col items-center py-8 text-center sm:py-12">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><Sparkles className="h-5 w-5" /></span>
              <h2 className="mt-3 text-base font-medium text-ink">{mode === 'general' ? 'What would you like to ask?' : courseId ? 'Ask about this course' : 'Choose a course above'}</h2>
              <p className="mt-1.5 max-w-xs text-xs leading-5 text-mute">{mode === 'general' ? 'Type your question below to start chatting.' : 'Your answers will use the selected course PDFs.'}</p>
            </div>}

            {messages.map((message) => {
              const isUser = message.role === 'user';
              const confidence = confidenceLabel(message.confidence, message.isNotFound);
              return <div key={message.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                {!isUser && <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600"><Bot className="w-4 h-4" /></span>}
                <div className={`max-w-[88%] min-w-0 ${isUser ? 'order-first' : ''}`}>
                  <div className={`rounded-2xl px-4 py-3 text-sm leading-6 ${isUser ? 'rounded-tr-md bg-blue-600 text-white' : message.isError ? 'border border-rose-200 bg-rose-50 text-rose-800' : 'rounded-tl-md border border-slate-100 bg-slate-50 text-slate-800'}`}>
                    {message.loading ? <span className="inline-flex items-center gap-2 text-mute"><LoaderCircle className="w-4 h-4 animate-spin" />Looking through your study context…</span> : isUser || message.isError ? <span className="whitespace-pre-wrap break-words">{message.content}</span> : <AnswerText content={message.content} />}
                  </div>
                  {!isUser && !message.loading && !message.isError && <div className="mt-2 flex flex-wrap items-center gap-2"><button type="button" onClick={() => copyAnswer(message.content)} aria-label="Copy answer" className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"><Copy className="h-3.5 w-3.5" />Copy</button></div>}
                  {!isUser && !message.loading && !message.isError && message.sources?.length > 0 && <details className="mt-2 rounded-xl border border-border bg-[var(--surface)] px-3 py-2">
                    <summary className="cursor-pointer text-xs font-medium text-mute hover:text-ink"><Paperclip className="mr-1 inline h-3.5 w-3.5" />References ({message.sources.length})</summary>
                    <div className="mt-2 space-y-2">{message.sources.map((source, index) => <SourceCitation key={`${source.index}-${source.fileName}-${index}`} source={source} />)}</div>
                  </details>}
                  {!isUser && !message.loading && !message.isError && mode === 'course' && <p className="mt-2 text-[11px] text-mute">{confidence.label}</p>}
                  <p className={`mt-1 text-[10px] text-mute ${isUser ? 'text-right' : ''}`}>{formatTime(message.createdAt)}</p>
                </div>
                {isUser && <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700"><UserRound className="w-4 h-4" /></span>}
              </div>;
            })}
          </div>

          <form onSubmit={(event) => sendQuestion(event)} className="shrink-0 border-t border-border bg-white p-2 pb-14 sm:p-3 sm:pb-3 xl:p-4">
            <div className="rounded-[22px] border border-slate-200 bg-slate-50/70 px-2.5 py-2 focus-within:border-blue-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-50 sm:px-3">
              <label htmlFor="ask-question" className="sr-only">Your question</label>
              <div className="flex items-end gap-2">
                {mode === 'course' && <>
                  <input id="ask-course-file" ref={attachmentInputRef} type="file" accept=".pdf,.docx,.png,.jpg,.jpeg,.webp" onChange={uploadCourseAttachment} className="sr-only" disabled={!courseId || uploadingAttachment || isAsking} />
                  <label htmlFor="ask-course-file" aria-label="Attach course material" title="Attach a document or image" className={'mb-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-500 focus-within:ring-2 focus-within:ring-blue-500 ' + (!courseId || uploadingAttachment || isAsking ? 'cursor-not-allowed opacity-40' : 'cursor-pointer hover:bg-slate-200 hover:text-blue-700')}><Paperclip className="h-5 w-5" /></label>
                </>}
                <textarea ref={questionInputRef} id="ask-question" value={question} onChange={(event) => { setQuestion(event.target.value.slice(0, 2000)); event.target.style.height = '44px'; event.target.style.height = `${Math.min(event.target.scrollHeight, 132)}px`; }} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendQuestion(event); } }} rows={1} maxLength={2000} placeholder={mode === 'general' ? 'Message Academia AI…' : 'Ask about your course…'} className="max-h-32 min-h-[44px] min-w-0 flex-1 resize-none overflow-y-auto border-0 bg-transparent px-2 py-2.5 text-sm leading-5 text-ink outline-none placeholder:text-slate-400 focus:ring-0" />
                <button type="submit" disabled={isAsking || uploadingAttachment || !question.trim()} aria-label="Send question" className="mb-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-700 text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40"><ArrowUp className="h-5 w-5" /></button>
              </div>
              <div className="flex min-h-7 items-center justify-between gap-2 px-1 pt-1">
                <div className="flex min-w-0 items-center gap-1.5">
                  {mode === 'course' && attachedFile?.courseId === courseId && <span className="flex min-w-0 items-center gap-1 text-[10px] text-emerald-700"><Check className="h-3.5 w-3.5 shrink-0" /><span className="max-w-36 truncate">{uploadingAttachment ? 'Adding PDF…' : attachedFile.name}</span></span>}
                  {mode === 'general' && <span className="text-[10px] text-mute">Enter to send · Shift+Enter for a new line</span>}
                </div>
                <span className="text-[10px] text-mute">{question.length}/2000</span>
              </div>
            </div>
          </form>
        </section>

      </div>
      <Modal isOpen={recentOpen} onClose={() => setRecentOpen(false)}><div className="modal-body w-[min(92vw,620px)]"><div className="mb-4 flex items-center justify-between border-b border-border pb-3"><div><h2 className="text-base font-semibold text-ink">Recent chats</h2><p className="mt-1 text-xs text-mute">Reopen a recent question and its answer.</p></div><button type="button" onClick={() => setRecentOpen(false)} aria-label="Close recent chats" className="flex h-9 w-9 items-center justify-center rounded-lg text-mute hover:bg-[var(--background)]"><X className="h-4 w-4" /></button></div>{recentLoading ? <div className="flex justify-center py-10"><Spinner /></div> : recentChats.length ? <div className="max-h-[65dvh] divide-y divide-border overflow-y-auto">{recentChats.map((chat) => { const chatCourse = courses.find((course) => course._id === (chat.course?._id || chat.course)); return <button key={chat._id} type="button" onClick={() => { setMessages(toChatMessages([chat])); if (chatCourse) { if (mode !== 'course' || courseId !== chatCourse._id) skipHistoryRef.current = true; setMode('course'); setCourseId(chatCourse._id); } else { setMode('general'); setCourseId(''); } setRecentOpen(false); }} className="block w-full px-1 py-3 text-left hover:bg-[var(--background)]"><span className="flex items-start justify-between gap-3"><span className="line-clamp-2 text-sm font-medium text-ink">{chat.question}</span><span className="shrink-0 text-[10px] text-mute">{formatTime(chat.createdAt)}</span></span><span className="mt-1 block truncate text-xs text-mute">{chatCourse?.title || 'General AI'} · {chat.answer}</span></button>; })}</div> : <div className="py-10 text-center"><History className="mx-auto h-6 w-6 text-mute" /><p className="mt-2 text-sm font-medium text-ink">No recent chats yet</p><p className="mt-1 text-xs text-mute">Your questions and AI answers will appear here.</p></div>}</div></Modal>
    </div>
  );
}
