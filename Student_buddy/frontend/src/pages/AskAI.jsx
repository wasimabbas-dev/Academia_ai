import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCourses } from '../hooks/useCourses';
import { useChatHistory } from '../hooks/useChatHistory';
import { ragAPI } from '../api/rag';
import { useToast } from '../components/ui/Toast';
import { Card, Button, Spinner, Badge, EmptyState } from '../components/ui';
import {
  Sparkles, Send, Bot, User, FileText, Loader2, Clock, Copy,
  AlertCircle, CheckCircle2, MessageCircle, ArrowRight, Trash2,
  RefreshCw, ChevronRight, X,
} from 'lucide-react';

const formatRelative = (iso) => {
  try {
    const d = new Date(iso); const now = new Date();
    const diffMins = Math.floor((now - d) / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hr ago`;
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch (e) { return ''; }
};

const formatTime = (iso) => {
  try { return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
};

const confidenceLabel = (confidence, isNotFound) => {
  if (isNotFound) return { label: 'Not in materials', variant: 'default' };
  if (confidence >= 70) return { label: 'High confidence', variant: 'success' };
  if (confidence >= 40) return { label: 'Partial match', variant: 'warning' };
  return { label: 'Low confidence', variant: 'error' };
};

export default function AskAI() {
  const navigate = useNavigate();
  const { data: courses, loading: coursesLoading } = useCourses();
  const { addToast } = useToast();

  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [courseId, setCourseId] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isAsking, setIsAsking] = useState(false);
  const messagesEndRef = useRef(null);

  const { data: history, loading: historyLoading, refetch: refetchHistory } =
    useChatHistory({ courseId: courseId || undefined, limit: 50, enabled: !!courseId });

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages]);

  useEffect(() => {
    if (!courseId || !history) return;
    const courseMsgs = [];
    const sorted = [...history].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    for (const item of sorted) {
      courseMsgs.push({ id: `hist-q-${item._id}`, role: 'user', content: item.question, createdAt: item.createdAt });
      courseMsgs.push({
        id: `hist-a-${item._id}`, role: 'assistant', content: item.answer || '',
        sources: (item.sources || []).map((s, i) => ({ index: i + 1, page: s.page, fileName: s.fileName, snippet: s.snippet || '' })),
        confidence: item.confidence, isNotFound: item.isNotFound, createdAt: item.createdAt,
      });
    }
    setMessages(courseMsgs);
  }, [courseId, history]);

  const handleSend = useCallback(async (e, overrides = {}) => {
    if (e) e.preventDefault();
    const askedQuestion = (overrides.question ?? question.trim());
    const targetCourseId = overrides.courseId ?? courseId;
    if (!askedQuestion || !targetCourseId) { addToast('Please enter a question and select a course', 'error'); return; }

    const userMsg = { id: `msg-${Date.now()}`, role: 'user', content: askedQuestion, createdAt: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion('');

    const aiMsgId = `msg-${Date.now() + 1}`;
    setMessages((prev) => [...prev, { id: aiMsgId, role: 'assistant', content: '', loading: true, createdAt: new Date().toISOString() }]);
    setIsAsking(true);

    try {
      const res = await ragAPI.ask({ question: askedQuestion, courseId: targetCourseId });
      const data = res.data;
      setMessages((prev) => prev.map((msg) =>
        msg.id === aiMsgId ? { ...msg, loading: false, content: data.answer, sources: data.sources || [], confidence: data.confidence, isNotFound: data.isNotFound } : msg
      ));
      refetchHistory();
    } catch (err) {
      setMessages((prev) => prev.filter((msg) => msg.id !== aiMsgId));
      addToast(err.response?.data?.message || 'Failed to get answer from AI', 'error');
    } finally { setIsAsking(false); }
  }, [question, courseId, addToast, refetchHistory]);

  const handleReAsk = useCallback((item) => {
    const targetCourseId = item.course || courseId;
    setCourseId(targetCourseId);
    setSelectedCourse(courses.find((c) => c._id === targetCourseId) || null);
    setQuestion(item.question);
    handleSend(null, { question: item.question, courseId: targetCourseId });
  }, [courses, handleSend, courseId]);

  if (coursesLoading) {
    return (<div className="page-container flex justify-center py-20"><Spinner size="w-8 h-8" /></div>);
  }
  if (!courses || courses.length === 0) {
    return (
      <div className="min-h-screen bg-ivory-100 flex flex-col items-center justify-center py-20 text-center px-6">
        <div className="w-16 h-16 rounded-2xl bg-terra-50 flex items-center justify-center text-terra-600 mb-6">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-ink mb-2">No courses yet</h2>
        <p className="text-body-sm text-mute max-w-md mb-8">Create a course before asking questions about your materials.</p>
        <Link to="/courses" className="btn-terra px-5 py-2.5 text-sm">Create your first course</Link>
      </div>
    );
  }

  const currentCourse = selectedCourse || courses.find((c) => c._id === courseId);

  return (
    <div className="min-h-screen bg-ivory-100">
      <header className="bg-white border-b border-border sticky top-0 z-20">
        <div className="page-container px-4 py-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" className="w-10 h-10 rounded-lg" onClick={() => setCourseId('')}>
              <ArrowRight className="w-5 h-5 text-forest-600" />
            </Button>
            <div>
              <h1 className="font-serif font-bold text-lg text-ink tracking-tight">AI Study Assistant</h1>
              <p className="text-[11px] text-mute">Grounded in your uploaded course materials</p>
            </div>
          </div>
        </div>
      </header>

      <div className="page-container pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 min-h-[70vh]">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-[11px] font-semibold text-mute uppercase tracking-wider">Course</span>
              <select
                value={courseId}
                onChange={(e) => {
                  setCourseId(e.target.value);
                  setSelectedCourse(courses.find((c) => c._id === e.target.value) || null);
                  if (!e.target.value) setMessages([]);
                }}
                className="w-full px-4 py-3 rounded-xl border border-border bg-white text-ink text-body-sm focus:ring-2 focus:ring-terra-400 focus:border-terra-400 outline-none transition-all cursor-pointer disabled:opacity-50"
                disabled={isAsking}
              >
                <option value="">Choose a course&hellip;</option>
                {courses.map((c) => (<option key={c._id} value={c._id}>{c.title || c.code || 'Course'}</option>))}
              </select>
              {currentCourse && (
                <span className="text-[11px] text-mute flex items-center gap-1.5 ml-3">
                  <FileText className="w-3 h-3" /> {currentCourse.materialCount || 0} materials
                </span>
              )}
            </div>

            {courseId ? (
              <div className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth">
                {messages.length === 0 && !isAsking && (
                  <div className="flex flex-col items-center justify-center text-center h-full py-20">
                    <div className="w-14 h-14 rounded-2xl bg-forest-50 flex items-center justify-center text-forest-600 mb-5">
                      <Bot className="w-7 h-7" />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-ink mb-2">Ready to help</h3>
                    <p className="text-body-sm text-mute max-w-md mb-8 px-6">
                      Ask anything about your course materials. Answers include page references from your uploaded PDFs.
                    </p>
                    <div className="w-full max-w-md space-y-2">
                      <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">Try asking:</p>
                      <ul className="text-body-sm text-mute space-y-1.5 list-disc list-inside">
                        <li>What are the key concepts in this chapter?</li>
                        <li>Explain the main theorem on page 42.</li>
                        <li>How does this relate to the syllabus?</li>
                      </ul>
                    </div>
                  </div>
                )}
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                    {msg.role === 'user' ? (
                      <>
                        <div className="max-w-[80%]">
                          <div className="bg-forest-700 text-white rounded-2xl rounded-tr-none p-4 text-body-sm leading-relaxed shadow-card">
                            {msg.content}
                          </div>
                          <div className="flex justify-end mt-1.5">
                            <span className="text-[10px] text-forest-400 font-medium">{formatTime(msg.createdAt)}</span>
                          </div>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-forest-700 flex items-center justify-center flex-shrink-0 ml-2">
                          <User className="w-4 h-4 text-white" />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-8 h-8 rounded-full bg-white border border-border flex items-center justify-center flex-shrink-0 mr-2">
                          {msg.loading ? <Loader2 className="w-4 h-4 text-terra-500 animate-spin" /> : <Bot className="w-4 h-4 text-forest-600" />}
                        </div>
                        <div className="max-w-[80%]">
                          <div className="bg-white border border-border rounded-2xl rounded-tl-none p-4 text-body-sm leading-relaxed shadow-card relative">
                            {msg.content}
                            {msg.loading && (
                              <div className="absolute top-4 right-4 flex gap-1.5">
                                {[1, 2, 3].map((i) => (
                                  <div key={i} className="w-1.5 h-1.5 bg-forest-200 rounded-full" style={{ animationDelay: `${i * 0.15}s`, animation: 'bounce 1.4s infinite ease-in-out both' }} />
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-[10px] text-mute font-medium">{formatTime(msg.createdAt)}</span>
                            {!msg.loading && msg.confidence !== undefined && (
                              <Badge variant={confidenceLabel(msg.confidence, msg.isNotFound).variant} className="px-2 py-0.5 text-[10px]">
                                {confidenceLabel(msg.confidence, msg.isNotFound).label}
                              </Badge>
                            )}
                            {!msg.loading && msg.isNotFound && (
                              <span className="text-[10px] text-mute">No matching evidence in your materials</span>
                            )}
                          </div>

                          {!msg.loading && msg.sources && msg.sources.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-border">
                              <div className="flex items-center gap-2 mb-3">
                                <span className="w-6 h-6 rounded-full bg-terra-100 flex items-center justify-center text-[10px] font-bold text-terra-700">S</span>
                                <span className="text-[10px] font-bold text-mute uppercase tracking-wider">Sources</span>
                              </div>
                              <div className="space-y-2">
                                {msg.sources.map((src) => (
                                  <div key={src.index} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-forest-50 border border-forest-100 cursor-pointer hover:bg-forest-100 hover:border-forest-200 transition-colors group">
                                    <div className="flex items-center gap-1 mt-0.5 shrink-0">
                                      <span className="text-[10px] font-bold text-terra-600 bg-terra-100 px-1.5 py-0.5 rounded">[{src.index}]</span>
                                      {src.page && <span className="text-[10px] text-mute font-medium">p. {src.page}</span>}
                                    </div>
                                    <div className="flex-1">
                                      <span className="text-[11px] font-medium text-ink truncate block">{src.fileName}</span>
                                      {src.snippet && (
                                        <p className="text-[11px] text-mute mt-0.5 leading-relaxed line-clamp-2">{src.snippet}</p>
                                      )}
                                    </div>
                                    <Copy className="w-3 h-3 text-mute group-hover:text-terra-600 transition-colors shrink-0" />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                ))}
                {isAsking && messages[messages.length - 1]?.loading && <div ref={messagesEndRef} />}
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-4 hidden lg:block">
            <div className="sticky top-5">
              <Card className="border-border shadow-card">
                <div className="p-5 border-b border-border">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-5 h-5 text-terra-500" />
                    <h3 className="font-serif font-bold text-lg text-ink">Recent History</h3>
                  </div>
                  <p className="text-[11px] text-mute">Your previous questions</p>
                </div>
                {historyLoading ? (
                  <div className="p-4 space-y-3">
                    <div className="h-3 bg-forest-100 rounded w-3/4 animate-pulse" />
                    <div className="h-3 bg-forest-100 rounded w-1/2 animate-pulse" />
                  </div>
                ) : history && history.length === 0 ? (
                  <div className="p-6 text-center">
                    <MessageCircle className="w-8 h-8 text-forest-200 mx-auto mb-3" />
                    <p className="text-body-sm font-medium text-ink mb-1">No recent questions</p>
                    <p className="text-[11px] text-mute">Ask your first question and it will appear here.</p>
                  </div>
                ) : (
                  <div className="space-y-2 p-1">
                    {history.slice(0, 8).map((item) => (
                      <button
                        key={item._id}
                        onClick={() => handleReAsk(item)}
                        className="w-full flex flex-col gap-2 p-3 rounded-xl border border-border bg-white hover:bg-forest-50 hover:border-terra-100 transition-all text-left"
                      >
                        <div className="line-clamp-1 text-body-sm font-medium text-ink group-hover:text-terra-700 transition-colors">{item.question}</div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-mute">{formatRelative(item.createdAt)}</span>
                          <Badge variant={confidenceLabel(item.confidence, item.isNotFound).variant} className="text-[10px] px-2 py-0.5">
                            {confidenceLabel(item.confidence, item.isNotFound).label}
                          </Badge>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed bottom message composer */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-border pt-2 pb-4">
        <div className="page-container px-4 py-3 md:px-8 lg:px-auto">
          <form onSubmit={handleSend} className="flex items-end gap-2 max-w-4xl mx-auto">
            <div className="relative flex-1">
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(e);
                  }
                }}
                placeholder="Ask anything about your course materials..."
                rows={1}
                className="w-full px-5 py-4 rounded-2xl border border-border text-ink placeholder-mute focus:outline-none focus:ring-2 focus:ring-terra-400 focus:border-terra-400 transition-all resize-none min-h-[56px] md:min-h-[64px]"
                disabled={isAsking}
                style={{ minHeight: '56px', overflowY: 'auto' }}
              />
              <div className="absolute bottom-2 right-2 text-[10px] text-mute hidden md:block">
                Shift + Enter for new line
              </div>
            </div>

            <button
              type="button"
              onClick={() => setQuestion('')}
              disabled={isAsking}
              className="p-3.5 rounded-2xl border border-border text-mute hover:bg-forest-50 hover:text-forest-700 hover:border-terra-200 transition-all disabled:opacity-50 disabled:pointer-events-none"
              aria-label="Clear input"
            >
              <X className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => { if (question.trim()) handleSend(new Event('submit')); }}
              disabled={isAsking || !question.trim()}
              className="btn-terra ml-2 px-5 py-4 rounded-2xl text-sm font-medium shadow-card disabled:opacity-60 disabled:pointer-events-none"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

