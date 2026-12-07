import { Link, useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useQuizzes } from '../../hooks/useQuizzes';
import { quizAPI } from '../../api/quizzes';
import { useToast } from '../../components/ui/Toast';
import { Button, Spinner, EmptyState } from '../../components/ui';
import { CheckCircle2, AlertTriangle, GraduationCap, RefreshCw } from 'lucide-react';

export default function QuizAttempt() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { data, loading, error, refetch } = useQuizzes();

  const quiz = data.find((q) => q._id === id);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  if (loading) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center h-96">
          <Spinner size="w-8 h-8" />
          <p className="mt-4 text-body-sm text-mute">Loading quiz...</p>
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
          <h3 className="text-lg font-semibold text-ink mb-2">Unable to load quiz</h3>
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
          <div className="w-16 h-16 rounded-full bg-forest-50 flex items-center justify-center text-mute mb-4">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-ink mb-2">Quiz not found</h3>
          <p className="text-body-sm text-mute mb-6">The quiz you're looking for doesn't exist.</p>
          <Button variant="primary" asChild>
            <Link to="/quizzes">Back to Quizzes</Link>
          </Button>
        </div>
      </div>
    );
  }

  // Status-aware views
  if (quiz.status === 'generating') {
    return (
      <div className="page-container max-w-2xl">
        <div className="page-header mb-6">
          <div>
            <h1 className="page-title">{quiz.title}</h1>
            <p className="page-description">Quiz is being generated from your course materials.</p>
          </div>
        </div>
        <EmptyState
          title="Quiz is being generated"
          subtitle="Please wait while the AI prepares your questions."
          icon={<Spinner className="w-10 h-10 animate-spin" />}
        />
        <div className="mt-8 flex justify-center">
          <Button variant="outline" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4 mr-2" /> Check Again
          </Button>
        </div>
      </div>
    );
  }

  if (quiz.status === 'failed') {
    return (
      <div className="page-container max-w-2xl">
        <div className="page-header mb-6">
          <div>
            <h1 className="page-title">{quiz.title}</h1>
            <p className="page-description">Quiz generation could not be completed.</p>
          </div>
        </div>
        <EmptyState
          title="Generation failed"
          subtitle="The AI could not generate questions for this quiz. Try regenerating it."
          icon={<AlertTriangle className="w-12 h-12 text-error-dark" />}
          action={{
            label: 'Regenerate Quiz',
            onClick: async () => {
              setRegenerating(true);
              try {
                const courseId =
                  quiz.course && typeof quiz.course === 'object' ? quiz.course._id : quiz.course;
                await quizAPI.generate({ courseId, numQuestions: 5 });
                addToast('Quiz regenerated successfully', 'success');
                await refetch();
              } catch (err) {
                addToast(err.response?.data?.message || 'Regeneration failed', 'error');
              } finally {
                setRegenerating(false);
              }
            },
          }}
        />
      </div>
    );
  }

  if (quiz.status === 'completed') {
    return (
      <div className="page-container max-w-2xl">
        <div className="page-header mb-6">
          <div>
            <h1 className="page-title">{quiz.title}</h1>
            <p className="page-description">
              You already completed this quiz. View your results below.
            </p>
          </div>
        </div>
        <div className="card-interactive p-8 text-center">
          <GraduationCap className="w-12 h-12 text-forest-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-ink mb-2">Quiz Already Completed</h3>
          <p className="text-body-sm text-mute mb-6">Your recorded score was {quiz.score}%.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button variant="primary" asChild>
              <Link to={`/quizzes/${id}/results`}>View Results</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/quizzes">Back to Quizzes</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // status === 'ready' — show the attempt form
  const questions = quiz.questions || [];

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
        quiz.course && typeof quiz.course === 'object' ? quiz.course._id : quiz.course;
      await quizAPI.generate({ courseId, numQuestions: questions.length || 5 });
      addToast('Quiz regenerated successfully', 'success');
      await refetch();
    } catch (err) {
      addToast(err.response?.data?.message || 'Regeneration failed', 'error');
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <div className="page-container max-w-2xl">
      <div className="page-header mb-6">
        <div>
          <h1 className="page-title">{quiz.title}</h1>
          <p className="page-description">
          Answer all {questions.length} questions to submit.
        </p>
        {regenerating && (
          <div className="mt-3 flex items-center gap-2 text-body-sm text-mute">
            <Spinner size="w-4 h-4" /> Regenerating…
          </div>
        )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {questions.map((q, i) => (
          <div key={i} className="card-interactive p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-lg bg-forest-50 text-forest-700 font-bold text-sm">
                {i + 1}
              </div>
              <p className="text-lg font-medium text-ink leading-relaxed">
                {q.questionText || 'Question'}
              </p>
            </div>
            <select
              value={answers[String(i)] || ''}
              onChange={(e) => setAnswers({ ...answers, [String(i)]: e.target.value })}
              className="input-field w-full mt-2"
            >
              <option value="">Select an answer</option>
              {(q.options || []).map((opt, j) => (
                <option key={j} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        ))}
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <button
            type="submit"
            disabled={submitting || regenerating}
            className="btn-primary w-full sm:w-auto"
          >
            {submitting ? (
              <span className="flex items-center justify-center gap-2">
                <Spinner size="w-4 h-4" />
                Submitting...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Submit Quiz
              </span>
            )}
          </button>
          <Button
            type="button"
            variant="outline"
            onClick={handleRegenerate}
            disabled={regenerating}
            className="w-full sm:w-auto"
          >
            {regenerating ? <Spinner size="w-4 h-4" /> : <RefreshCw className="w-4 h-4" mr-2 />}
            Regenerate
          </Button>
        </div>
      </form>
    </div>
  );
}
