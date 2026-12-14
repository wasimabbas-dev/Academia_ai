import { useState, useCallback } from 'react';
import { useCourses } from '../hooks/useCourses';
import { useMaterials } from '../hooks/useMaterials';
import { useChatHistory } from '../hooks/useChatHistory';
import { ragAPI } from '../api/rag';
import { useToast } from '../components/ui/Toast';
import SourceCitation from '../components/domain/SourceCitation';
import { Card, Button, EmptyState, Spinner, Badge } from '../components/ui';
import {
  Sparkles,
  Send,
  ArrowRight,
  Copy,
  CheckCircle2,
  Eye,
  AlertCircle,
  Clock,
  Bot,
  MessageCircle,
  ChevronRight,
} from 'lucide-react';

const formatRelative = (iso) => {
  try {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hr ago`;
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch (e) {
    return '';
  }
};

const confidenceColor = (confidence, isNotFound) => {
  if (isNotFound) return 'text-forest-300 bg-forest-50 border-border';
  if (confidence >= 70) return 'text-success-text bg-success-light border-green-200';
  if (confidence >= 40) return 'text-warning-text bg-warning-light border-yellow-200';
  return 'text-error-dark bg-error-light border-red-200';
};

export default function AskAI() {
  const { data: courses, loading: coursesLoading } = useCourses();
  const { data: materials, loading: materialsLoading } = useMaterials();
  const { addToast } = useToast();

  const [question, setQuestion] = useState('');
  const [courseId, setCourseId] = useState('');
  const [answer, setAnswer] = useState(null);
  const [asking, setAsking] = useState(false);

  const {
    data: history,
    loading: historyLoading,
    refetch: refetchHistory,
  } = useChatHistory({ courseId, limit: 50, enabled: !!courseId });

  const ask = useCallback(
    async (e) => {
      if (e) e.preventDefault();
      if (!question.trim() || !courseId) {
        addToast('Please enter a question and select a course', 'error');
        return;
      }
      setAsking(true);
      setAnswer(null);
      try {
        const res = await ragAPI.ask({ question, courseId });
        setAnswer(res.data);
        refetchHistory();
      } catch (err) {
        addToast(err.response?.data?.message || 'Failed to get answer', 'error');
      } finally {
        setAsking(false);
      }
    },
    [question, courseId, addToast, refetchHistory],
  );

  const fillFromHistory = useCallback(
    (item) => {
      setQuestion(item.question);
      setCourseId(item.course || courseId);
      setAnswer({
        answer: item.answer,
        confidence: item.confidence,
        isNotFound: item.isNotFound,
        hasCitations: item.sources && item.sources.length > 0,
        grounded: item.grounded,
        sources: (item.sources || []).map((s, i) => ({
          index: i + 1,
          page: s.page,
          fileName: s.fileName,
          snippet: s.snippet || '',
        })),
      });
    },
    [courseId],
  );

  const reAsk = useCallback(
    (item) => {
      setQuestion(item.question);
      setCourseId(item.course || courseId);
      ask();
    },
    [ask, courseId],
  );

  if (coursesLoading || materialsLoading) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center h-96">
          <Spinner size="w-8 h-8" />
          <p className="mt-4 text-body-sm text-mute">Loading courses and materials...</p>
        </div>
      </div>
    );
  }

  if (!courses || courses.length === 0) {
    return (
      <div className="page-container max-w-2xl">
        <EmptyState
          title="No courses found"
          subtitle="Please create a course before asking questions."
          action={{
            label: 'Create Course',
            onClick: () => {},
          }}
          icon={<Sparkles className="w-12 h-12 text-terra-600" />}
        />
      </div>
    );
  }

  if (!materials || materials.length === 0) {
    return (
      <div className="page-container max-w-2xl">
        <EmptyState
          title="No materials found"
          subtitle="Please upload a PDF for your course before asking questions."
          icon={<Sparkles className="w-12 h-12 text-terra-600" />}
        />
      </div>
    );
  }

  const isServiceUnavailable =
    answer &&
    answer.confidence === 0 &&
    !answer.isNotFound &&
    !answer.grounded;

  return (
    <div className="page-container max-w-7xl">
      <div className="page-header mb-6">
        <div>
          <h1 className="page-title">Ask AI</h1>
          <p className="page-description">
            Get grounded answers from your uploaded course materials, with source citations.
          </p>
        </div>
      </div>

      <div className="ask-layout">
        <div className="flex flex-col gap-6">
          <Card className="ask-composer-card">
            <div className="ask-card-header">
              <div className="ask-card-title">
                <Sparkles className="w-5 h-5 text-terra-600" />
                AI Assistant
              </div>
              <span className="text-[10px] font-bold text-forest-300 uppercase tracking-wider">
                RAG-powered
              </span>
            </div>
            <div className="ask-card-body">
              <p className="ask-composer-title">Ask a question</p>
              <p className="ask-composer-subtitle">
                Select your course and type anything about your uploaded materials.
              </p>

              <form onSubmit={ask} className="space-y-4">
                <div>
                  <label className="field-label">Course</label>
                  <select
                    value={courseId}
                    onChange={(e) => {
                      setCourseId(e.target.value);
                      if (!question) setAnswer(null);
                    }}
                    className="ask-select"
                    required
                    disabled={asking}
                  >
                    <option value="">Select a course</option>
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.title || c.code || 'Course'}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label">Question</label>
                  <textarea
                    value={question}
                    onChange={(e) => {
                      setQuestion(e.target.value);
                      setAnswer(null);
                    }}
                    className="ask-textarea"
                    placeholder="e.g. What is Von Neumann architecture?"
                    disabled={asking}
                    rows={4}
                  />
                </div>
                <Button
                  type="submit"
                  disabled={asking || !courseId || !question.trim()}
                  className="ask-ask-btn"
                >
                  {asking ? (
                    <span className="flex items-center justify-center gap-2">
                      <Spinner size="w-4 h-4" />
                      Thinking…
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <Send className="w-4 h-4" />
                      Ask Question
                    </span>
                  )}
                </Button>
              </form>
            </div>
          </Card>

          {answer && (
            <Card className="ask-answer-card ask-fade-in">
              <div className="ask-card-header">
                <div className="ask-card-title">
                  <ArrowRight className="w-5 h-5 text-terra-600" />
                  Answer
                </div>
                <div className="flex items-center gap-2">
                  {answer.isNotFound && (
                    <Badge variant="info" className="px-2.5 py-1 text-[11px]">
                      Not found in materials
                    </Badge>
                  )}
                  {!answer.isNotFound && answer.confidence > 0 && (
                    <Badge
                      variant={
                        answer.confidence >= 70
                          ? 'success'
                          : answer.confidence >= 40
                            ? 'warning'
                            : 'error'
                      }
                      className={`px-2.5 py-1 text-[11px] ${confidenceColor(
                        answer.confidence,
                        false,
                      )}`}
                    >
                      Confidence: {answer.confidence}%
                    </Badge>
                  )}
                  {answer.grounded && !isServiceUnavailable && (
                    <span className="text-[10px] text-green-600 flex items-center gap-1 font-medium">
                      <CheckCircle2 className="w-3 h-3" /> Grounded in sources
                    </span>
                  )}
                </div>
              </div>

              {isServiceUnavailable && (
                <div className="p-4 mb-4 bg-amber-50 border border-amber-100 rounded-xl">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-amber-800">
                        AI service temporarily unavailable
                      </p>
                      <p className="text-xs text-amber-700 mt-1">
                        {answer.answer}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {!isServiceUnavailable && (
                <div className="p-6">
                  <div className="ask-answer-content">{answer.answer}</div>

                  {!answer.isNotFound && answer.hasCitations && (
                    <div className="mb-4 p-3 bg-forest-50 rounded-xl border border-border">
                      <div className="flex items-center gap-2 mb-2">
                        <Eye className="w-3 h-3 text-terra-600 shrink-0" />
                        <p className="text-body-xs font-medium text-forest-600">
                          This answer includes source citations from your materials.
                        </p>
                      </div>
                    </div>
                  )}

                  {answer.isNotFound && (
                    <div className="mb-4 p-3 bg-amber-50 rounded-xl border border-amber-100">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-3 h-3 text-amber-600 shrink-0 mt-0.5" />
                        <p className="text-body-xs text-amber-700 leading-relaxed">
                          The AI could not find this answer in your uploaded materials.
                          Try rephrasing your question or uploading more relevant documents.
                        </p>
                      </div>
                    </div>
                  )}

                  {answer.sources && answer.sources.length > 0 && (
                    <div>
                      <h4 className="ask-sources-title">
                        <Copy className="w-3.5 h-3.5 shrink-0" /> Sources
                      </h4>
                      <div className="space-y-2">
                        {answer.sources.map((src) => (
                          <SourceCitation
                            key={src.index}
                            source={{
                              index: src.index,
                              page: src.page,
                              fileName: src.fileName,
                              snippet: src.snippet,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <Card className="ask-history-card">
            <div className="ask-card-header">
              <div className="ask-card-title">
                <Clock className="w-5 h-5 text-terra-600" />
                Recent Questions
              </div>
            </div>
            <div className="ask-card-body p-0">
              {historyLoading ? (
                <div className="p-6">
                  <div className="ask-skeleton-title"></div>
                  <div className="ask-skeleton-text"></div>
                  <div className="ask-skeleton-text" style={{ width: '70%' }}></div>
                </div>
              ) : history && history.length === 0 ? (
                <div className="p-6 empty-ask">
                  <div className="empty-ask-icon">
                    <MessageCircle className="w-7 h-7" />
                  </div>
                  <p className="text-body-sm font-medium text-ink mb-1">
                    No recent questions
                  </p>
                  <p className="text-body-xs text-mute">
                    Ask your first question and it will appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-navy-100">
                  {history.map((item) => (
                    <button
                      key={item._id}
                      onClick={() => reAsk(item)}
                      className="ask-history-item group"
                    >
                      <div className="ask-history-question">{item.question}</div>
                      <div className="ask-history-meta">
                        <div className="ask-history-answer">
                          {(item.answer || '').slice(0, 160)}…
                        </div>
                        <div className="flex items-center justify-between pt-2">
                          <span className="text-[10px] text-forest-300">
                            {formatRelative(item.createdAt)}
                          </span>
                          <div
                            className={`ask-history-confidence ${
                              item.isNotFound
                                ? 'text-forest-300 bg-forest-50 border-border'
                                : item.confidence >= 70
                                  ? 'text-success-text bg-success-light border-green-200'
                                  : item.confidence >= 40
                                    ? 'text-warning-text bg-warning-light border-yellow-200'
                                    : 'text-error-dark bg-error-light border-red-200'
                            }`}
                          >
                            <span className="ask-history-confidence.dot" />
                            {item.isNotFound ? 'Not found' : item.confidence + '%'}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Card>

          <p className="text-[11px] text-forest-300 text-center">
            Your questions and answers are saved privately under your account.
          </p>
        </div>
      </div>
    </div>
  );
}
