import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCourses } from '../../hooks/useCourses';
import { ragAPI } from '../../api/rag';
import { useToast } from '../../components/ui/Toast';
import { Card, Button, Badge } from '../../components/ui';
import {
  computeTargetCourseId,
  validateQuestion,
  formatTime,
  confidenceLabel,
} from '../../lib/askHelpers';
import {
  Bot,
  User,
  Send,
  X,
  Loader2,
  ChevronRight,
  Copy,
  MessageCircle,
  Sparkles,
} from 'lucide-react';

export default function AIFloatingChat({ onClose, iconPosition, onOpenAskAI }) {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { data: courses, loading: coursesLoading } = useCourses();

  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [courseId, setCourseId] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [mode, setMode] = useState('course');
  const [isAsking, setIsAsking] = useState(false);
  const messagesEndRef = useRef(null);
  const chatRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const handleSend = useCallback(
    async (e) => {
      if (e) e.preventDefault();
      const askedQuestion = question.trim();
      const targetCourseId = computeTargetCourseId(mode, courseId);
      const validation = validateQuestion(mode, askedQuestion, targetCourseId);
      if (!validation.ok) {
        addToast(validation.error, 'error');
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
        { id: aiMsgId, role: 'assistant', content: '', loading: true, createdAt: new Date().toISOString() },
      ]);
      setIsAsking(true);

      try {
        const res = await ragAPI.ask({ question: askedQuestion, courseId: targetCourseId });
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
      } catch (err) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === aiMsgId
              ? {
                  ...msg,
                  loading: false,
                  content:
                    err.response?.data?.message ||
                    'Sorry, I could not get an answer right now. Please try again.',
                  isError: true,
                }
              : msg
          )
        );
        addToast(err.response?.data?.message || 'Failed to get answer from AI', 'error');
      } finally {
        setIsAsking(false);
      }
    },
    [question, courseId, mode, addToast]
  );

  const openFullPage = () => {
    onClose();
    onOpenAskAI();
  };

  if (coursesLoading) {
    return null;
  }

  if (!courses || courses.length === 0) {
    // Allow asking in General mode even without courses.
    if (mode === 'general') {
      // fall through to the main UI
    } else {
      return (
        <div
          ref={chatRef}
          className="fixed right-4 bottom-16 z-[100] w-72 rounded-2xl border border-border bg-white shadow-soft animate-scale-in p-4 text-center"
        >
          <MessageCircle className="w-8 h-8 mx-auto text-mute mb-2" />
          <p className="text-xs font-medium text-ink mb-1">No courses yet</p>
          <p className="text-[10px] text-mute mb-3">Create a course before asking questions.</p>
          <Button variant="ghost" size="sm" onClick={openFullPage} className="w-full text-xs">
            Open Ask AI page <ChevronRight className="w-3 h-3 ml-1" />
          </Button>
          <button
            onClick={onClose}
            className="absolute top-2 right-2 w-6 h-6 rounded-full hover:bg-forest-50 flex items-center justify-center text-mute transition-colors"
            aria-label="Close"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      );
    }
  }

  const currentCourse = selectedCourse || courses.find((c) => c._id === courseId);

  return (
    <div
      ref={chatRef}
      className="fixed right-4 bottom-16 z-[100] w-80 max-w-[92vw] max-h-[85vh] rounded-2xl border border-border bg-white shadow-soft animate-scale-in flex flex-col overflow-hidden"
      style={{
        top: iconPosition?.y != null ? Math.max(4, iconPosition.y - 420) : undefined,
        right: iconPosition?.x != null ? undefined : '1rem',
        left: iconPosition?.x != null ? iconPosition.x : undefined,
        bottom: iconPosition?.y != null ? 'auto' : undefined,
      }}
    >
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center gap-3 bg-white/80 backdrop-blur">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#6366F1] flex items-center justify-center text-white shadow-md shrink-0">
          <Bot className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-serif font-bold text-sm text-ink leading-tight">AI Assistant</h3>
          <p className="text-[10px] text-mute truncate">
            {mode === 'general' ? 'General knowledge assistant' : 'Grounded in your course materials'}
          </p>
        </div>
        <div className="flex items-center gap-2 ml-2">
          <Button variant="ghost" size="sm" onClick={openFullPage} className="!p-1.5 w-7 h-7">
            <ChevronRight className="w-3 h-3" />
          </Button>
          <button
            onClick={onClose}
            className="w-6 h-6 rounded-full hover:bg-forest-50 flex items-center justify-center text-mute transition-colors"
            aria-label="Close"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Mode toggle: Ask in course vs General */}
      <div className="px-4 py-2 border-b border-border bg-white/50 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <label className="text-[10px] font-semibold text-forest-600 uppercase tracking-wider shrink-0">
            Ask
          </label>
          <div className="inline-flex items-center rounded-xl border border-border">
            <button
              onClick={() => setMode('course')}
              className={`px-3 py-1.5 text-xs font-medium transition-all ${
                mode === 'course'
                  ? 'bg-forest-700 text-white rounded-l-xl shadow-sm'
                  : 'text-mute hover:bg-forest-50 rounded-l-xl'
              }`}
            >
              In course
            </button>
            <button
              onClick={() => setMode('general')}
              className={`px-3 py-1.5 text-xs font-medium transition-all ${
                mode === 'general'
                  ? 'bg-forest-700 text-white rounded-r-xl shadow-sm'
                  : 'text-mute hover:bg-forest-50 rounded-r-xl'
              }`}
            >
              General
            </button>
          </div>
          <p className="text-[10px] text-mute shrink-0 ml-2 max-w-[140px] truncate">
            {mode === 'general' ? 'Not tied to any course.' : 'Answers from your course materials.'}
          </p>
        </div>
      </div>

      {/* Horizontal course chips row */}
      {mode === 'course' && courses.length > 0 && (
        <div className="px-4 py-2 border-b border-border bg-forest-50/40">
          <div className="flex items-center gap-2 mb-1">
            <label className="text-[10px] font-semibold text-forest-600 uppercase tracking-wider shrink-0">
              Course
            </label>
            {currentCourse && (
              <span className="text-[10px] text-mute shrink-0">({currentCourse.materialCount || 0} materials)</span>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mb-1">
            <button
              onClick={() => {
                setCourseId('');
                setSelectedCourse(null);
                setMessages([]);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                !courseId
                  ? 'bg-forest-700 text-white border-transparent shadow-sm'
                  : 'border-border bg-white text-ink hover:bg-forest-50'
              } shrink-0`}
            >
              All
            </button>
            {courses.map((c) => {
              const active = courseId === c._id;
              return (
                <button
                  key={c._id}
                  onClick={() => {
                    setCourseId(c._id);
                    setSelectedCourse(c);
                    setMessages([]);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                    active
                      ? 'bg-forest-700 text-white border-transparent shadow-sm'
                      : 'border-border bg-white text-ink hover:bg-forest-50'
                  } shrink-0`}
                >
                  {c.title || c.code || 'Course'}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Chat body */}
      <div ref={messagesEndRef} className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.length === 0 && !isAsking && (
          <div className="flex flex-col items-center justify-center text-center py-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#6366F1] flex items-center justify-center text-white mb-3 shadow-lg shadow-[#2563EB]/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-ink mb-1">
              {mode === 'general' ? 'Ask me anything' : 'Ask me anything'}
            </p>
            <p className="text-[10px] text-mute max-w-xs px-3">
              {mode === 'general'
                ? "I'll answer from my general knowledge."
                : "I'll answer using your uploaded course materials."}
            </p>
          </div>
        )}

        {messages.map((msg) => {
          const conf = confidenceLabel(msg.confidence, msg.isNotFound);
          return (
            <div
              key={msg.id}
              className={`flex animate-fade-in ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'user' ? (
                <>
                  <div className="max-w-[82%]">
                    <div className="bg-gradient-to-br from-[#2563EB] to-[#3B82F6] text-white rounded-xl rounded-tr-md p-3 text-[11px] leading-relaxed whitespace-pre-wrap break-words">
                      {msg.content}
                    </div>
                    <div className="flex justify-end mt-1">
                      <span className="text-[9px] text-mute font-medium">{formatTime(msg.createdAt)}</span>
                    </div>
                  </div>
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#2563EB] to-[#6366F1] flex items-center justify-center shrink-0 ml-1 self-start">
                    <User className="w-3 h-3 text-white" />
                  </div>
                </>
              ) : (
                <>
                  <div className="w-6 h-6 rounded-full bg-white border border-border flex items-center justify-center shrink-0 mr-1 self-start shadow-sm">
                    {msg.loading ? (
                      <Loader2 className="w-3 h-3 text-forest-600 animate-spin" />
                    ) : (
                      <Bot className="w-3 h-3 text-forest-700" />
                    )}
                  </div>
                  <div className="max-w-[82%] min-w-0">
                    <div className={`bg-white border border-border rounded-xl rounded-tl-md p-3 text-[11px] leading-relaxed shadow-card ${msg.isError ? 'border-terra-300 bg-terra-50 text-terra-900' : ''}`}>
                      {msg.loading ? (
                        <div className="flex items-center gap-1">
                          <div className="flex gap-0.5">
                            {[0, 1, 2].map((i) => (
                              <span key={i} className="w-1 h-1 rounded-full bg-forest-500 animate-pulse" style={{ animationDelay: `${i * 0.15}s` }} />
                            ))}
                          </div>
                          <span className="text-mute text-[10px]">Analyzing…</span>
                        </div>
                      ) : (
                        <div className="whitespace-pre-wrap break-words text-ink">{msg.content}</div>
                      )}
                    </div>
                    {!msg.loading && (
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        <span className="text-[9px] text-mute font-medium">{formatTime(msg.createdAt)}</span>
                        {msg.confidence !== undefined && (
                          <Badge variant={conf.variant} className="!px-2 !py-0 !text-[9px]">
                            {conf.label}
                          </Badge>
                        )}
                      </div>
                    )}
                    {!msg.loading && msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-border">
                        <div className="flex items-center gap-1 mb-1">
                          <span className="w-4 h-4 rounded-full bg-terra-100 flex items-center justify-center text-[9px] font-bold text-terra-700">S</span>
                          <span className="text-[9px] font-bold text-mute uppercase tracking-wider">
                            {msg.sources.length} Source{msg.sources.length === 1 ? '' : 's'}
                          </span>
                        </div>
                        <div className="space-y-1">
                          {msg.sources.map((src) => (
                            <div key={src.index} className="group flex items-start gap-2 p-1.5 rounded-lg bg-forest-50/60 border border-border hover:bg-forest-50 transition-colors">
                              <div className="flex items-center gap-0.5 mt-0.5 shrink-0">
                                <span className="text-[9px] font-bold text-terra-700 bg-terra-100 px-1 py-0.5 rounded">[{src.index}]</span>
                                {src.page && <span className="text-[9px] text-mute font-medium">p. {src.page}</span>}
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className="text-[9.5px] font-medium text-ink truncate block">{src.fileName}</span>
                                {src.snippet && <p className="text-[9px] text-mute mt-0.5 leading-relaxed line-clamp-2">{src.snippet}</p>}
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const text = `[${src.index}] ${src.fileName}${src.page ? `, p. ${src.page}` : ''}${src.snippet ? `\n${src.snippet}` : ''}`;
                                  navigator.clipboard?.writeText(text).then(() => addToast('Citation copied', 'success'));
                                }}
                                className="p-1 rounded text-mute hover:text-forest-700 shrink-0"
                                aria-label="Copy citation"
                              >
                                <Copy className="w-3 h-3" />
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
      </div>

      {/* Composer */}
      <div className="border-t border-border p-3 bg-white/90 backdrop-blur">
        <form onSubmit={handleSend} className="flex items-end gap-1.5">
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
                mode === 'general'
                  ? 'Ask anything in general…'
                  : !courseId
                  ? 'Select a course to start asking…'
                  : 'Ask anything about your course…'
              }
              rows={1}
              className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-border bg-white text-[11px] text-ink placeholder-mute focus:outline-none focus:ring-2 focus:ring-terra-400 focus:border-terra-400 transition-all resize-none min-h-[40px] max-h-24 shadow-sm"
              disabled={isAsking}
              style={{ overflowY: 'auto' }}
            />
          </div>
          <button
            type="button"
            onClick={() => setQuestion('')}
            disabled={isAsking || !question}
            className="p-2 rounded-xl border border-border bg-white text-mute hover:bg-forest-50 hover:text-forest-700 transition-all disabled:opacity-40"
            aria-label="Clear input"
          >
            <X className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => (question.trim() ? handleSend(new Event('submit')) : null)}
            disabled={isAsking || !question.trim()}
            className="px-2.5 py-2 rounded-xl bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-all disabled:opacity-50 shrink-0"
            aria-label="Send message"
          >
            {isAsking ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
