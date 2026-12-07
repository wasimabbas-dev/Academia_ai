import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, ArrowLeft, Trophy, Target } from 'lucide-react';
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
        setError(err.response?.data?.message || 'Failed to load quiz results.');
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
      <div className="max-w-3xl mx-auto mt-10 p-6 bg-error-light border border-error-light/50 rounded-2xl p-6 text-center">
        <p className="text-error-dark font-medium">{error || 'Result not found.'}</p>
        <button
          onClick={() => navigate('/quizzes')}
          className="mt-4 px-4 py-2 bg-white border border-error-light/50 text-error-dark rounded-xl hover:bg-error-light transition-colors"
        >
          Back to Quizzes
        </button>
      </div>
    );
  }

  const totalQuestions = result.questions.length;
  // Backend stores `score` as a 0-100 percentage, not a raw point count
  const scorePercentage = totalQuestions > 0 ? Math.round(result.score || 0) : 0;
  const correctCount = totalQuestions > 0 ? Math.round((scorePercentage / 100) * totalQuestions) : 0;
  const isPassed = scorePercentage >= 50;

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      {/* Top Navigation */}
      <button
        onClick={() => navigate('/quizzes')}
        className="group flex items-center text-sm font-medium text-mute hover:text-terra-600 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Quizzes
      </button>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink">{result.title || 'Quiz Results'}</h1>
        <p className="text-mute mt-1">Course: {result.course?.title || 'Unknown Course'}</p>
      </div>

      {/* Score Card */}
      <div className="bg-white rounded-2xl border border-border overflow-hidden mb-8 shadow-card">
        <div className="p-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-6">
            <div className={`p-5 rounded-full ${isPassed ? 'bg-success-light text-success-text' : 'bg-error-dark text-error-text'}`}>
              <Trophy className="w-12 h-12" />
            </div>
            <div>
              <p className="text-sm font-medium text-mute mb-1 uppercase tracking-wider">Your Score</p>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-extrabold text-ink">{scorePercentage}%</span>
                <span className="text-2xl text-forest-300 font-medium">
                  {correctCount} / {totalQuestions}
                </span>
              </div>
            </div>
          </div>
          <div className="w-full md:w-64">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-forest-600 flex items-center gap-1">
                <Target className="w-4 h-4" /> Accuracy
              </span>
              <span className={`text-sm font-bold ${isPassed ? 'text-success-text' : 'text-error-dark'}`}>
                {scorePercentage.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-forest-50 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all duration-1000 ease-out ${isPassed ? 'bg-success-dark' : 'bg-error-dark'}`}
                style={{ width: `${scorePercentage}%` }}
              ></div>
            </div>
            <p className="text-xs text-mute mt-2 text-right">
              {isPassed ? 'Great job! You passed.' : 'Keep practicing!'}
            </p>
          </div>
        </div>
      </div>

      {/* Detailed Review Section */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-ink mb-4 flex items-center gap-2">
          Detailed Review
        </h2>

        {result.questions.map((question, index) => {
          const userAnswer = result.userAnswers ? result.userAnswers[index] : null;
          const isCorrect = userAnswer === question.correctAnswer;

          return (
            <div key={index} className="bg-white rounded-2xl border border-border p-6 shadow-card">
              <div className="flex items-start gap-4 mb-4">
                <span className={`flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${isCorrect ? 'bg-success-light text-success-text' : 'bg-error-light text-error-text'}`}>
                  {index + 1}
                </span>
                <h3 className="text-lg font-medium text-ink leading-snug mt-1">
                  {question.questionText}
                </h3>
              </div>
              <div className="ml-12 space-y-3">
                {question.options.map((option, optIndex) => {
                  const isSelected = userAnswer === option;
                  const isCorrectOption = question.correctAnswer === option;
                  let containerStyle = "border-border bg-forest-50 hover:bg-forest-50";
                  let textStyle = "text-forest-600";
                  let Icon = null;
                  if (isSelected && isCorrectOption) {
                    containerStyle = "border-success-dark bg-success-light";
                    textStyle = "text-success-text font-medium";
                    Icon = <CheckCircle className="w-5 h-5 text-success-dark flex-shrink-0" />;
                  } else if (isSelected && !isCorrectOption) {
                    containerStyle = "border-error-dark bg-error-light";
                    textStyle = "text-error-text font-medium";
                    Icon = <XCircle className="w-5 h-5 text-error-dark flex-shrink-0" />;
                  } else if (!isSelected && isCorrectOption) {
                    containerStyle = "border-success-dark bg-white border-dashed";
                    textStyle = "text-forest-500";
                    Icon = <CheckCircle className="w-5 h-5 text-success-dark flex-shrink-0" />;
                  }
                  return (
                    <div key={optIndex} className={`flex items-center justify-between p-4 rounded-lg border-2 transition-colors ${containerStyle}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 ${isSelected ? 'border-current' : 'border-forest-300'}`}>
                          {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-current"></div>}
                        </div>
                        <span className={`text-sm sm:text-base ${textStyle}`}>{option}</span>
                      </div>
                      {Icon}
                    </div>
                  );
                })}
              </div>
              {question.explanation && (
                <div className="ml-12 mt-4 p-4 bg-terra-50 rounded-lg border border-terra-100">
                  <p className="text-sm text-terra-700">
                    <span className="font-bold">Explanation: </span>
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
