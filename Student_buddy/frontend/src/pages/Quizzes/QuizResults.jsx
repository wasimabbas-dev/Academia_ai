import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  XCircle,
  ArrowLeft,
  Trophy,
  Target,
} from 'lucide-react';
import { getQuizResult } from '../../api/quizzes';
import { Spinner } from '../../components/ui/Spinner';

const QuizResults = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchResult = async () => {
      try {
        setLoading(true);
        const data = await getQuizResult(id);
        setResult(data);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load quiz results.'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Spinner size="w-8 h-8" />
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="max-w-3xl mx-auto mt-10 px-4 sm:px-6">
        <div className="bg-error-light border border-error-light/50 rounded-2xl p-6 text-center">
          <p className="text-error-text font-medium">
            {error || 'Result not found.'}
          </p>
          <button
            onClick={() => navigate('/quizzes')}
            className="mt-4 px-4 py-2 bg-white border border-error-light/50 text-error-text rounded-xl hover:bg-error-light transition-colors"
          >
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  const totalQuestions = result.questions.length;
  // Backend stores `score` as a 0-100 percentage, not a raw point count
  const scorePercentage =
    totalQuestions > 0 ? Math.round(result.score || 0) : 0;
  const lastAttempt = result.attempts?.[result.attempts.length - 1];
  const questionResults = lastAttempt?.questionResults || [];
  const correctCount = questionResults.filter((item) => item.correct).length;
  const isPassed = scorePercentage >= 50;

  return (
    <div className="page-container max-w-5xl animate-fade-in">
      <button
        onClick={() => navigate('/quizzes')}
        className="group inline-flex items-center text-sm font-medium text-mute hover:text-forest-700 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-0.5 transition-transform" />
        Back to Quizzes
      </button>

      <div className="mb-8">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
          {result.title || 'Quiz Results'}
        </h1>
        <p className="text-mute mt-1 text-sm">
          {result.course?.title || 'Unknown Course'}
        </p>
      </div>

      {/* Score card */}
      <div className="card !p-0 overflow-hidden mb-8">
        <div className="p-6 sm:p-8 flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
          <div className="flex items-center gap-5">
            <div
              className={`p-4 rounded-2xl shrink-0 ${
                isPassed
                  ? 'bg-success-light text-success-text'
                  : 'bg-error-light text-error-text'
              }`}
            >
              <Trophy className="w-10 h-10" />
            </div>
            <div>
              <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-1">
                Your Score
              </p>
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-4xl sm:text-5xl font-extrabold text-ink">
                  {scorePercentage}%
                </span>
                <span className="text-lg sm:text-xl text-mute font-medium">
                  {correctCount} / {totalQuestions} questions at 70%+
                </span>
              </div>
              <p
                className={`text-[11px] font-semibold mt-1 ${
                  isPassed ? 'text-success-text' : 'text-error-text'
                }`}
              >
                {isPassed ? 'Passed' : 'Not passed'}
              </p>
            </div>
          </div>

          <div className="w-full md:w-64">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[11px] font-semibold text-mute flex items-center gap-1 uppercase tracking-wider">
                <Target className="w-3.5 h-3.5" />
                Accuracy
              </span>
              <span
                className={`text-sm font-bold ${
                  isPassed ? 'text-success-text' : 'text-error-text'
                }`}
              >
                {scorePercentage.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-forest-100 rounded-full h-2.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ease-out ${
                  isPassed ? 'bg-success-dark' : 'bg-error-dark'
                }`}
                style={{ width: `${scorePercentage}%` }}
              />
            </div>
            <p className="text-[11px] text-mute mt-2 text-right">
              {isPassed ? 'Great job!' : 'Keep practicing!'}
            </p>
          </div>
        </div>
      </div>

      {/* Review */}
      <div className="space-y-4">
        <h2 className="font-serif text-lg font-bold text-ink">
          Detailed Review
        </h2>

        {result.questions.map((question, index) => {
          const userAnswer = result.userAnswers
            ? result.userAnswers[index]
            : null;
          const grading = questionResults[index];
          const isCorrect = grading?.correct ?? userAnswer === question.correctAnswer;

          return (
            <div key={index} className="card !p-5 sm:!p-6">
              <div className="flex items-start gap-3 mb-4">
                <span
                  className={`shrink-0 w-8 h-8 rounded-full font-bold text-sm flex items-center justify-center ${
                    isCorrect
                      ? 'bg-success-light text-success-text'
                      : 'bg-error-light text-error-text'
                  }`}
                >
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1"><p className="text-base sm:text-lg font-medium text-ink leading-snug pt-1">{question.questionText}</p><p className="mt-1 text-xs text-mute">{question.questionType === 'written' ? 'Written answer' : question.questionType === 'fill_blank' ? 'Fill in the blank' : 'Multiple choice'} · {grading?.earned ?? (isCorrect ? 100 : 0)}%</p></div>
              </div>

              {question.questionType === 'written' || question.questionType === 'fill_blank' ? <div className="sm:ml-11 rounded-lg border border-border bg-[var(--background)] p-3 text-sm text-ink"><p><strong>Your answer:</strong> {userAnswer || 'No answer'}</p>{question.questionType === 'fill_blank' && <p className="mt-2"><strong>Expected:</strong> {question.correctAnswer}{question.acceptedAnswers?.length ? `, ${question.acceptedAnswers.join(', ')}` : ''}</p>}{grading?.feedback && <p className="mt-2"><strong>AI feedback:</strong> {grading.feedback}</p>}</div> : <div className="sm:ml-11 space-y-2">
                {question.options.map((option, optIndex) => {
                  const isSelected = userAnswer === option;
                  const isCorrectOption = question.correctAnswer === option;

                  let containerStyle =
                    'border-border bg-white hover:bg-forest-50';
                  let textStyle = 'text-ink';
                  let Icon = null;

                  if (isSelected && isCorrectOption) {
                    containerStyle =
                      'border-success-dark/60 bg-success-light';
                    textStyle = 'text-success-text font-medium';
                    Icon = (
                      <CheckCircle className="w-4 h-4 text-success-dark shrink-0" />
                    );
                  } else if (isSelected && !isCorrectOption) {
                    containerStyle =
                      'border-error-dark/60 bg-error-light';
                    textStyle = 'text-error-text font-medium';
                    Icon = (
                      <XCircle className="w-4 h-4 text-error-dark shrink-0" />
                    );
                  } else if (!isSelected && isCorrectOption) {
                    containerStyle =
                      'border-success-dark/60 bg-white border-dashed';
                    textStyle = 'text-success-text';
                    Icon = (
                      <CheckCircle className="w-4 h-4 text-success-dark shrink-0" />
                    );
                  }

                  return (
                    <div
                      key={optIndex}
                      className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${containerStyle}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'border-current'
                              : 'border-ivory-400'
                          }`}
                        >
                          {isSelected && (
                            <div className="w-2 h-2 rounded-full bg-current" />
                          )}
                        </div>
                        <span className={`text-sm ${textStyle} break-words`}>
                          {option}
                        </span>
                      </div>
                      {Icon}
                    </div>
                  );
                })}
              </div>}

              {question.explanation && (
                <div className="sm:ml-11 mt-4 p-3 rounded-xl bg-terra-50 border border-terra-100">
                  <p className="text-[12px] text-ink leading-relaxed">
                    <span className="font-bold text-terra-700">
                      Explanation:{' '}
                    </span>
                    {question.explanation}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default QuizResults;
