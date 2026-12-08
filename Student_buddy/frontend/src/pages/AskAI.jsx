import { useState, useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useCourses } from '../hooks/useCourses';
import { useChatHistory } from '../hooks/useChatHistory';
import { ragAPI } from '../api/rag';
import { useToast } from '../components/ui/Toast';
import { Card, Button, Spinner, Badge } from '../components/ui';
import {
  Sparkles,
  Send,
  Bot,
  User,
  FileText,
  Loader2,
  Clock,
  Copy,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  X,
  BookOpen,
  ArrowRight,
} from 'lucide-react';

const formatRelative = (iso) => {
  try {
    const d = new Date(iso);
    const now = new Date();
    const diffMins = Math.floor((now - d) / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hr ago`;
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch (e) {
    return '';
  }
};

const formatTime = (iso) => {
  try {
    return new Date(iso).toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (e) {
    return '';
  }
};

const confidenceLabel = (confidence, isNotFound) => {
  if (isNotFound) return { label: 'Not in materials', variant: 'default' };
  if (confidence >= 70) return { label: 'High confidence', variant: 'success' };
  if (confidence >= 40) return { label: 'Partial match', variant: 'warning' };
  return { label: 'Low confidence', variant: 'error' };
};

const TRY_ASKING = [
  'What are the key concepts in this chapter?',
  'Explain the main theorem on page 42.',
  'How does this relate to the syllabus?',
];

export default function AskAI() {
  const { data: courses, loading: coursesLoading } = useCourses();
  const { addToast } = useToast();

  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [courseId, setCourseId] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isAsking, setIsAsking] = useState(false);
  const messagesEndRef = useRef(null);

  const {
    data: history,
    loading: historyLoading,
    refetch: refetchHistory,
  } = useChatHistory({
    courseId: courseId || undefined,
    limit: 50,
    enabled: !!courseId,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  useEffect(() => {
    if (!courseId || !history) return;
    const courseMsgs = [];
    const sorted = [...history].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );
    for (const item of sorted) {
      courseMsgs.push({
        id: `hist-q-${item._id}`,
        role: 'user',
        content: item.question,
        createdAt: item.createdAt,
      });
      courseMsgs.push({
        id: `hist-a-${item._id}`,
        role: 'assistant',
        content: item.answer || '',
        sources: (item.sources || []).map((s, i) => ({
          index: i + 1,
          page: s.page,
          fileName: s.fileName,
          snippet: s.snippet || '',
        })),
        confidence: item.confidence,
        isNotFound: item.isNotFound,
        createdAt: item.createdAt,
      });
    }
    setMessages(courseMsgs);
  }, [courseId, history]);

  const handleSend = useCallback(
    async (e, overrides = {}) => {
      if (e) e.preventDefault();
      const askedQuestion = overrides.question ?? question.trim();
      const targetCourseId = overrides.courseId ?? courseId;
      if (!askedQuestion || !targetCourseId) {
        addToast('Please enter a question and select a course', 'error');
        return;
      }

      const userMsg = {
        id: `msg-${Date.now()}`,
        role: 'user',
        content: askedQuestion,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setQuestion('');

      const aiMsgId = `msg-${Date.now() + 1}`;
      setMessages((prev) => [
        ...prev,
        {
          id: aiMsgId,
          role: 'assistant',
          content: '',
          loading: true,
          createdAt: new Date().toISOString(),
        },
      ]);
      setIsAsking(true);

      try {
        const res = await ragAPI.ask({
          question: askedQuestion,
          courseId: targetCourseId,
        });
        const data = res.data;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === aiMsgId
              ? {
                  ...msg,
                  loading: false,
                  content: data.answer,
                  sources: data.sources || [],
                  confidence: data.confidence,
                  isNotFound: data.isNotFound,
                }
              : msg
          )
        );
        refetchHistory();
      } catch (err) {
        setMessages((prev) => prev.filter((msg) => msg.id !== aiMsgId));
        addToast(
          err.response?.data?.message || 'Failed to get answer from AI',
          'error'
        );
      } finally {
        setIsAsking(false);
      }
    },
    [question, courseId, addToast, refetchHistory]
  );

  const handleReAsk = useCallback(
    (item) => {
      const targetCourseId = item.course || courseId;
      setCourseId(targetCourseId);
      setSelectedCourse(courses.find((c) => c._id === targetCourseId) || null);
      setQuestion(item.question);
      handleSend(null, { question: item.question, courseId: targetCourseId });
    },
    [courses, handleSend, courseId]
  );

  const handleCopySource = useCallback(
    (src) => {
      const text = `[${src.index}] ${src.fileName}${
        src.page ? `, p. ${src.page}` : ''
      }${src.snippet ? `\n${src.snippet}` : ''}`;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => addToast('Citation copied', 'success'))
          .catch(() => addToast('Could not copy citation', 'error'));
      } else {
        addToast('Clipboard not available', 'error');
      }
    },
    [addToast]
  );

  if (coursesLoading) {
    return (
      <div className="page-container flex justify-center py-20">
        <Spinner size="w-8 h-8" />
      </div>
    );
  }

  if (!courses || courses.length === 0) {
    return (
      <div className="page-container flex flex-col items-center justify-center py-20 text-center px-6 min-h-[70vh]">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#6366F1] flex items-center justify-center text-white mb-6 shadow-lg shadow-[#2563EB]/20">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-ink mb-2">
          No courses yet
        </h2>
        <p className="text-body-sm text-mute max-w-md mb-8">
          Create a course before asking questions about your materials.
        </p>
        <Link to="/courses" className="btn-primary gap-2 px-5 py-2.5 text-sm">
          Create your first course
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const currentCourse = selectedCourse || courses.find((c) => c._id === courseId);

  return (
    <div className="min-h-screen bg-ivory-100">
      {/* ================= HEADER ================= */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-border">
        <div className="page-container px-4 sm:px-6">
          <div className="flex items-center gap-3 py-3">
            <Button
              variant="ghost"
              className="!p-2 rounded-lg shrink-0"
              onClick={() => setCourseId('')}
              aria-label="Change course"
              title="Change course"
            >
              <ChevronLeft className="w-5 h-5 text-forest-700" />
            </Button>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#6366F1] flex items-center justify-center text-white shadow-md shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-serif font-bold text-base sm:text-lg text-ink tracking-tight truncate">
                  AI Study Assistant
                </h1>
                {isAsking && (
                  <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-forest-50 text-forest-700 text-[10px] font-semibold shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-forest-700 animate-pulse" />
                    Thinking
                  </span>
                )}
              </div>
              <p className="text-[11px] text-mute truncate">
                Grounded in your uploaded course materials
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="page-container px-4 sm:px-6 pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* ================= CHAT COLUMN ================= */}
          <div className="lg:col-span-8 min-h-[70vh] flex flex-col">
            {/* Course selector */}
            <div className="mb-4">
              <label className="field-label">Course</label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <select
                  value={courseId}
                  onChange={(e) => {
                    setCourseId(e.target.value);
                    setSelectedCourse(
                      courses.find((c) => c._id === e.target.value) || null
                    );
                    if (!e.target.value) setMessages([]);
                  }}
                  className="input-field !py-2.5 flex-1"
                  disabled={isAsking}
                >
                  <option value="">Choose a course…</option>
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title || c.code || 'Course'}
                    </option>
                  ))}
                </select>
                {currentCourse && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-mute px-2 py-1 rounded-md bg-white border border-border self-start sm:self-auto shrink-0">
                    <FileText className="w-3 h-3" />
                    {currentCourse.materialCount || 0} materials
                  </span>
                )}
              </div>
            </div>

            {/* Chat body */}
            {!courseId ? (
              <div className="flex-1 flex items-center justify-center py-12">
                <div className="text-center max-w-md px-6">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-forest-50 flex items-center justify-center text-forest-700 mb-5">
                    <BookOpen className="w-7 h-7" />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-ink mb-2">
                    Select a course to begin
                  </h3>
                  <p className="text-body-sm text-mute">
                    Choose one of your courses above and the AI will answer
                    using that course&apos;s materials.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-6 scroll-smooth">
                {/* Empty conversation state */}
                {messages.length === 0 && !isAsking && (
                  <div className="flex flex-col items-center justify-center text-center py-12">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#6366F1] flex items-center justify-center text-white mb-5 shadow-lg shadow-[#2563EB]/20">
                      <Bot className="w-8 h-8" />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-ink mb-2">
                      Ready to help
                    </h3>
                    <p className="text-body-sm text-mute max-w-md mb-8 px-6">
                      Ask anything about your course materials. Answers include
                      page references from your uploaded PDFs.
                    </p>
                    <div className="w-full max-w-md">
                      <p className="text-[10px] font-semibold text-mute uppercase tracking-[0.14em] mb-3">
                        Try asking
                      </p>
                      <div className="space-y-2">
                        {TRY_ASKING.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setQuestion(s)}
                            className="w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-border text-body-sm text-ink hover:bg-forest-50 hover:border-forest-200 transition-colors group"
                          >
                            <ChevronRight className="w-4 h-4 text-mute group-hover:text-forest-700 transition-colors shrink-0" />
                            <span className="flex-1">{s}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Messages */}
                {messages.map((msg) => {
                  const conf = confidenceLabel(msg.confidence, msg.isNotFound);
                  return (
                    <div
                      key={msg.id}
                      className={`flex animate-fade-in ${
                        msg.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {msg.role === 'user' ? (
                        <>
                          <div className="max-w-[85%] sm:max-w-[80%]">
                            <div className="bg-gradient-to-br from-[#2563EB] to-[#3B82F6] text-white rounded-2xl rounded-tr-md p-4 text-body-sm leading-relaxed shadow-md shadow-[#2563EB]/20 whitespace-pre-wrap break-words">
                              {msg.content}
                            </div>
                            <div className="flex justify-end mt-1.5">
                              <span className="text-[10px] text-mute font-medium">
                                {formatTime(msg.createdAt)}
                              </span>
                            </div>
                          </div>
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2563EB] to-[#6366F1] flex items-center justify-center shrink-0 ml-2 self-start">
                            <User className="w-4 h-4 text-white" />
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-8 h-8 rounded-full bg-white border border-border flex items-center justify-center shrink-0 mr-2 self-start shadow-sm">
                            {msg.loading ? (
                              <Loader2 className="w-4 h-4 text-forest-600 animate-spin" />
                            ) : (
                              <Bot className="w-4 h-4 text-forest-700" />
                            )}
                          </div>
                          <div className="max-w-[85%] sm:max-w-[80%] min-w-0">
                            <div className="bg-white border border-border rounded-2xl rounded-tl-md p-4 text-body-sm leading-relaxed shadow-card">
                              {msg.loading ? (
                                <div className="flex items-center gap-2">
                                  <div className="flex gap-1">
                                    {[0, 1, 2].map((i) => (
                                      <span
                                        key={i}
                                        className="w-1.5 h-1.5 rounded-full bg-forest-500 animate-pulse"
                                        style={{
                                          animationDelay: `${i * 0.15}s`,
                                        }}
                                      />
                                    ))}
                                  </div>
                                  <span className="text-mute text-xs">
                                    Analyzing your materials…
                                  </span>
                                </div>
                              ) : (
                                <div className="whitespace-pre-wrap break-words text-ink">
                                  {msg.content}
                                </div>
                              )}
                            </div>

                            {!msg.loading && (
                              <div className="flex items-center gap-2 mt-2 flex-wrap">
                                <span className="text-[10px] text-mute font-medium">
                                  {formatTime(msg.createdAt)}
                                </span>
                                {msg.confidence !== undefined && (
                                  <Badge
                                    variant={conf.variant}
                                    className="!px-2 !py-0.5 !text-[10px]"
                                  >
                                    {conf.label}
                                  </Badge>
                                )}
                                {msg.isNotFound && (
                                  <span className="text-[10px] text-mute">
                                    No matching evidence in your materials
                                  </span>
                                )}
                              </div>
                            )}

                            {!msg.loading &&
                              msg.sources &&
                              msg.sources.length > 0 && (
                                <div className="mt-3 pt-3 border-t border-border">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="w-5 h-5 rounded-full bg-terra-100 flex items-center justify-center text-[9px] font-bold text-terra-700">
                                      S
                                    </span>
                                    <span className="text-[10px] font-bold text-mute uppercase tracking-wider">
                                      {msg.sources.length}{' '}
                                      {msg.sources.length === 1
                                        ? 'Source'
                                        : 'Sources'}
                                    </span>
                                  </div>
                                  <div className="space-y-2">
                                    {msg.sources.map((src) => (
                                      <div
                                        key={src.index}
                                        className="group flex items-start gap-2.5 p-2.5 rounded-xl bg-forest-50/60 border border-border hover:bg-forest-50 hover:border-forest-200 transition-colors"
                                      >
                                        <div className="flex items-center gap-1 mt-0.5 shrink-0">
                                          <span className="text-[10px] font-bold text-terra-700 bg-terra-100 px-1.5 py-0.5 rounded">
                                            [{src.index}]
                                          </span>
                                          {src.page && (
                                            <span className="text-[10px] text-mute font-medium">
                                              p. {src.page}
                                            </span>
                                          )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <span className="text-[11px] font-medium text-ink truncate block">
                                            {src.fileName}
                                          </span>
                                          {src.snippet && (
                                            <p className="text-[11px] text-mute mt-0.5 leading-relaxed line-clamp-2">
                                              {src.snippet}
                                            </p>
                                          )}
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => handleCopySource(src)}
                                          className="p-1 rounded text-mute hover:text-forest-700 hover:bg-white transition-colors shrink-0"
                                          aria-label="Copy citation"
                                          title="Copy citation"
                                        >
                                          <Copy className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* ================= HISTORY SIDEBAR ================= */}
          <div className="lg:col-span-4 hidden lg:block">
            <div className="sticky top-20">
              <Card className="!p-0 overflow-hidden">
                <div className="px-5 py-4 border-b border-border">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-forest-700" />
                    <h3 className="font-serif font-bold text-base text-ink">
                      Recent History
                    </h3>
                  </div>
                  <p className="text-[11px] text-mute mt-0.5">
                    {courseId
                      ? 'Your previous questions for this course'
                      : 'Select a course to view history'}
                  </p>
                </div>

                {historyLoading ? (
                  <div className="p-4 space-y-3">
                    <div className="h-3 bg-forest-100 rounded w-3/4 animate-pulse" />
                    <div className="h-3 bg-forest-100 rounded w-1/2 animate-pulse" />
                    <div className="h-3 bg-forest-100 rounded w-2/3 animate-pulse" />
                  </div>
                ) : !courseId ? (
                  <div className="p-6 text-center">
                    <MessageCircle className="w-8 h-8 text-mute mx-auto mb-3" />
                    <p className="text-body-sm font-medium text-ink mb-1">
                      No course selected
                    </p>
                    <p className="text-[11px] text-mute">
                      Pick a course to see your previous questions.
                    </p>
                  </div>
                ) : history && history.length === 0 ? (
                  <div className="p-6 text-center">
                    <MessageCircle className="w-8 h-8 text-mute mx-auto mb-3" />
                    <p className="text-body-sm font-medium text-ink mb-1">
                      No recent questions
                    </p>
                    <p className="text-[11px] text-mute">
                      Ask your first question and it will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="p-2 space-y-1 max-h-[calc(100vh-14rem)] overflow-y-auto">
                    {history.slice(0, 8).map((item) => {
                      const conf = confidenceLabel(
                        item.confidence,
                        item.isNotFound
                      );
                      return (
                        <button
                          key={item._id}
                          onClick={() => handleReAsk(item)}
                          className="w-full flex flex-col gap-2 p-3 rounded-lg hover:bg-forest-50 transition-colors text-left"
                        >
                          <p className="line-clamp-2 text-body-sm font-medium text-ink leading-snug">
                            {item.question}
                          </p>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] text-mute">
                              {formatRelative(item.createdAt)}
                            </span>
                            <Badge
                              variant={conf.variant}
                              className="!px-2 !py-0.5 !text-[10px]"
                            >
                              {conf.label}
                            </Badge>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* ================= COMPOSER ================= */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3">
          <form onSubmit={handleSend} className="flex items-end gap-2">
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
                placeholder={
                  !courseId
                    ? 'Select a course above to start asking…'
                    : 'Ask anything about your course materials…'
                }
                rows={1}
                className="w-full px-5 py-3.5 pr-14 rounded-2xl border border-border bg-white text-ink placeholder-mute focus:outline-none focus:ring-2 focus:ring-terra-400 focus:border-terra-400 transition-all resize-none min-h-[56px] max-h-40 shadow-sm"
                disabled={isAsking}
                style={{ overflowY: 'auto' }}
              />
              <div className="absolute bottom-2 right-3 text-[10px] text-mute hidden md:block pointer-events-none">
                <kbd className="px-1 py-0.5 rounded bg-ivory-200 border border-border text-[9px] font-mono">
                  Shift
                </kbd>{' '}
                +{' '}
                <kbd className="px-1 py-0.5 rounded bg-ivory-200 border border-border text-[9px] font-mono">
                  Enter
                </kbd>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setQuestion('')}
              disabled={isAsking || !question}
              className="p-3.5 rounded-2xl border border-border bg-white text-mute hover:bg-forest-50 hover:text-forest-700 hover:border-forest-200 transition-all disabled:opacity-40 disabled:pointer-events-none"
              aria-label="Clear input"
            >
              <X className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (question.trim()) handleSend(new Event('submit'));
              }}
              disabled={isAsking || !question.trim()}
              className="btn-primary !px-4 !py-3.5 rounded-2xl shrink-0 disabled:opacity-50 disabled:pointer-events-none"
              aria-label="Send message"
            >
              {isAsking ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}