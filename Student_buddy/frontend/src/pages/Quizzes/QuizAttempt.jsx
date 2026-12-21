import { Link, useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useQuizzes } from '../../hooks/useQuizzes';
import { quizAPI } from '../../api/quizzes';
import { useToast } from '../../components/ui/Toast';
import { Button, Spinner, EmptyState } from '../../components/ui';
import {
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  GraduationCap,
  RefreshCw,
  ChevronRight,
  Check,
} from 'lucide-react';

export default function QuizAttempt() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { data, loading, error, refetch } = useQuizzes();

  const quiz = data.find((q) => q._id === id);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [isRetaking, setIsRetaking] = useState(false);

  if (loading) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center h-96 gap-3">
          <Spinner size="w-8 h-8" />
          <p className="text-body-sm text-mute">Loading quiz…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center text-center py-20">
          <div className="w-16 h-16 rounded-full bg-error-light flex items-center justify-center text-error-dark mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-ink mb-2">
            Unable to load quiz
          </h3>
          <p className="text-body-sm text-mute mb-6">{error}</p>
          <Button variant="primary" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center text-center py-20">
          <div className="w-16 h-16 rounded-full bg-forest-50 flex items-center justify-center text-forest-700 mb-4">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-ink mb-2">
            Quiz not found
          </h3>
          <p className="text-body-sm text-mute mb-6">
            The quiz you&apos;re looking for doesn&apos;t exist.
          </p>
          <Link to="/quizzes" className="btn-primary px-4 py-2.5 text-sm">
            Back to Quizzes
          </Link>
        </div>
      </div>
    );
  }

  // ---------- generating ----------
  if (quiz.status === 'generating') {
    return (
      <div className="page-container max-w-2xl">
        <div className="page-header mb-6">
          <div>
            <h1 className="page-title">{quiz.title}</h1>
            <p className="page-description">
              Quiz is being generated from your course materials.
            </p>
          </div>
        </div>

        <div className="card !p-8 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-forest-50 flex items-center justify-center mb-4">
            <Spinner size="w-8 h-8" />
          </div>
          <h3 className="font-serif text-lg font-bold text-ink mb-1">
            Generating your questions
          </h3>
          <p className="text-body-sm text-mute mb-6 max-w-sm mx-auto">
            This usually takes a few seconds. You can check again or come back
            later.
          </p>
          <Button
            variant="secondary"
            onClick={() => refetch()}
            className="mx-auto"
          >
            <span className="inline-flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Check Again
            </span>
          </Button>
        </div>
      </div>
    );
  }

  // ---------- failed ----------
  if (quiz.status === 'failed') {
    return (
      <div className="page-container max-w-2xl">
        <div className="page-header mb-6">
          <div>
            <h1 className="page-title">{quiz.title}</h1>
            <p className="page-description">
              Quiz generation could not be completed.
            </p>
          </div>
        </div>

        <div className="card !p-8 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-error-light flex items-center justify-center text-error-dark mb-4">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h3 className="font-serif text-lg font-bold text-ink mb-1">
            Generation failed
          </h3>
          <p className="text-body-sm text-mute mb-6 max-w-sm mx-auto">
            The AI could not generate questions for this quiz. Try regenerating
            it.
          </p>
          <Button
            variant="primary"
            disabled={regenerating}
            onClick={async () => {
              setRegenerating(true);
              try {
                const courseId =
                  quiz.course && typeof quiz.course === 'object'
                    ? quiz.course._id
                    : quiz.course;
                await quizAPI.generate({ courseId, numQuestions: 5 });
                addToast('Quiz regenerated successfully', 'success');
                await refetch();
              } catch (err) {
                addToast(
                  err.response?.data?.message || 'Regeneration failed',
                  'error'
                );
              } finally {
                setRegenerating(false);
              }
            }}
          >
            {regenerating ? (
              <span className="inline-flex items-center gap-2">
                <Spinner size="w-4 h-4" />
                Regenerating…
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
                Regenerate Quiz
              </span>
            )}
          </Button>
        </div>
      </div>
    );
  }

  // ---------- completed ----------
  if (quiz.status === 'completed' && !isRetaking) {
    return (
      <div className="page-container max-w-2xl">
        <div className="page-header mb-6">
          <div>
            <h1 className="page-title">{quiz.title}</h1>
            <p className="page-description">
              You already completed this quiz.
            </p>
          </div>
        </div>

        <div className="card !p-8 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-success-light flex items-center justify-center text-success-text mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="font-serif text-lg font-bold text-ink mb-1">
            Quiz Completed
          </h3>
          <p className="text-body-sm text-mute mb-2">
            Your recorded score was{' '}
            <span className="font-bold text-ink">{quiz.score}%</span>.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center mt-6">
            <Link
              to={`/quizzes/${id}/results`}
              className="btn-primary px-4 py-2.5 text-sm"
            >
              View Results
            </Link>
            <Link
              to="/quizzes"
              className="btn-secondary px-4 py-2.5 text-sm"
            >
              Back to Quizzes
            </Link>
            <Button variant="secondary" onClick={() => { setAnswers({}); setIsRetaking(true); }}>
              <RefreshCw className="mr-2 h-4 w-4" />Retake quiz
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ---------- ready ----------
  const questions = quiz.questions || [];
  const answeredCount = questions.filter(
    (_, i) => !!answers[String(i)]
  ).length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const answerArray = questions.map((_, i) => answers[String(i)] || '');
      await quizAPI.submit(id, answerArray);
      navigate(`/quizzes/${id}/results`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Submit failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const courseId =
        quiz.course && typeof quiz.course === 'object'
          ? quiz.course._id
          : quiz.course;
      await quizAPI.generate({ courseId, numQuestions: questions.length || 5 });
      addToast('Quiz regenerated successfully', 'success');
      await refetch();
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Regeneration failed',
        'error'
      );
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <div className="page-container max-w-3xl">
      <div className="mb-2">
        <Link
          to="/quizzes"
          className="inline-flex items-center gap-1 text-xs font-medium text-mute hover:text-forest-700 transition-colors"
        >
          ← All quizzes
        </Link>
      </div>

      <div className="page-header mb-6">
        <div className="min-w-0">
          <h1 className="page-title truncate">{quiz.title}</h1>
          <p className="page-description">
            {isRetaking ? 'Retake the quiz to practice again.' : 'Answer all ' + questions.length + ' questions to submit.'}
          </p>
        </div>
        <div className="shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-forest-50 text-forest-700 text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-forest-700" />
            {answeredCount} / {questions.length} answered
          </span>
        </div>
      </div>

      {regenerating && (
        <div className="mb-4 flex items-center gap-2 text-body-sm text-mute">
          <Spinner size="w-4 h-4" />
          Regenerating…
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {questions.map((q, i) => {
          const selected = answers[String(i)] || '';
          return (
            <div
              key={i}
              className="card !p-5 sm:!p-6 transition-colors duration-200"
            >
              <div className="flex items-start gap-3 mb-4">
                <div className="shrink-0 w-8 h-8 rounded-lg bg-forest-50 text-forest-700 flex items-center justify-center font-bold text-sm">
                  {i + 1}
                </div>
                <p className="text-base sm:text-lg font-medium text-ink leading-relaxed flex-1 pt-1">
                  {q.questionText || 'Question'}
                </p>
              </div>

              {q.questionType === 'written' ? <textarea rows={4} maxLength={2000} value={selected} onChange={(event) => setAnswers({ ...answers, [String(i)]: event.target.value })} placeholder="Write your answer here…" className="input-field ml-0 w-full resize-y text-sm sm:ml-11 sm:w-[calc(100%-2.75rem)]" aria-label={`Answer to question ${i + 1}`} /> : q.questionType === 'fill_blank' ? <input type="text" maxLength={2000} value={selected} onChange={(event) => setAnswers({ ...answers, [String(i)]: event.target.value })} placeholder="Your answer" className="input-field ml-0 w-full text-sm sm:ml-11 sm:w-[calc(100%-2.75rem)]" aria-label={`Answer to question ${i + 1}`} /> : <div className="space-y-1.5 pl-0 sm:pl-11">
                {(q.options || []).map((opt, j) => {
                  const isSelected = selected === opt;
                  return (
                    <label
                      key={j}
                      className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all duration-150 ${
                        isSelected
                          ? 'border-forest-700 bg-forest-50 ring-1 ring-forest-700/30'
                          : 'border-border bg-white hover:bg-forest-50/50 hover:border-forest-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${i}`}
                        value={opt}
                        checked={isSelected}
                        onChange={(e) =>
                          setAnswers({
                            ...answers,
                            [String(i)]: e.target.value,
                          })
                        }
                        className="h-4 w-4 shrink-0 accent-blue-700"
                      />
                      <span className="text-sm text-ink flex-1 leading-snug">
                        {opt}
                      </span>
                    </label>
                  );
                })}
              </div>}
            </div>
          );
        })}

        <div className="sticky bottom-4 z-10">
          <div className="card !p-3 sm:!p-4 flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between bg-white/95 backdrop-blur-md shadow-lg">
            <p className="text-[11px] text-mute px-2">
              <span className="font-semibold text-ink">
                {answeredCount} of {questions.length}
              </span>{' '}
              questions answered
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={handleRegenerate}
                disabled={regenerating}
              >
                <span className="inline-flex items-center gap-2">
                  {regenerating ? (
                    <Spinner size="w-4 h-4" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                  Regenerate
                </span>
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={submitting || regenerating}
              >
                {submitting ? (
                  <span className="inline-flex items-center gap-2">
                    <Spinner size="w-4 h-4" />
                    Submitting…
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Submit Quiz
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
