import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useQuizzes } from '../../hooks/useQuizzes';
import { useCourses } from '../../hooks/useCourses';
import { quizAPI } from '../../api/quizzes';
import QuizCard from '../../components/domain/QuizCard';
import { EmptyState, Button, Modal, Spinner, useToast } from '../../components/ui';
import { Sparkles, AlertCircle, Plus, GraduationCap } from 'lucide-react';

export default function QuizzesList() {
  const { data, loading, error, refetch } = useQuizzes();
  const { data: courses, loading: coursesLoading } = useCourses();
  const [modalOpen, setModalOpen] = useState(false);
  const [courseId, setCourseId] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [generating, setGenerating] = useState(false);
  const [courseFilter, setCourseFilter] = useState('');

  const { addToast } = useToast();

  if (loading) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center h-96">
          <Spinner size="w-8 h-8" />
          <p className="mt-4 text-body-sm text-mute">Loading quizzes...</p>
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
          <h3 className="text-lg font-semibold text-ink mb-2">Unable to load quizzes</h3>
          <p className="text-body-sm text-mute mb-6">{error}</p>
          <Button variant="primary" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!courseId) {
      addToast('Please select a course', 'error');
      return;
    }
    setGenerating(true);
    try {
      await quizAPI.generate({ courseId, numQuestions });
      addToast('Quiz generated successfully', 'success');
      setModalOpen(false);
      setNumQuestions(5);
      setCourseId('');
      await refetch();
    } catch (err) {
      addToast(err.response?.data?.message || 'Quiz generation failed', 'error');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Quizzes</h1>
          <p className="page-description">Take and review your quizzes.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Generate Quiz
            </span>
          </Button>
          <Link to="/materials/upload">
            <Button variant="secondary">
              <span className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Upload Material
              </span>
            </Button>
          </Link>
        </div>
      </div>

      {data.length > 0 && (
        <div className="mb-6 max-w-xs">
          <label className="field-label">Filter by course</label>
          <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} className="input-field w-full">
            <option value="">All courses</option>
            {courses.map((course) => <option key={course._id} value={course._id}>{course.title}</option>)}
          </select>
        </div>
      )}

      <div className="space-y-8">
        {(() => {
          const filtered = courseFilter
            ? data.filter((quiz) => (quiz.course?._id || quiz.course) === courseFilter)
            : data;
          if (filtered.length === 0) {
            return (
              <div className="col-span-full">
                <EmptyState
                  title="No quizzes"
                  subtitle="Generate your first quiz from course materials."
                  action={{
                    label: 'Create Quiz',
                    onClick: () => setModalOpen(true),
                  }}
                  icon={<GraduationCap className="w-12 h-12 text-terra-600" />}
                />
              </div>
            );
          }
          return Object.values(
            filtered.reduce((groups, quiz) => {
              const key = quiz.course?.title || 'Uncategorized';
              if (!groups[key]) groups[key] = [];
              groups[key].push(quiz);
              return groups;
            }, {})
          ).map((quizzes) => (
            <section key={quizzes[0].course?.title || 'Uncategorized'}>
              <h2 className="text-lg font-bold text-ink mb-3">{quizzes[0].course?.title || 'Uncategorized'}</h2>
              <div className="card-grid">
                {quizzes.map((quiz) => <QuizCard key={quiz._id} quiz={quiz} />)}
              </div>
            </section>
          ));
        })()}
      </div>

      {/* Generate Quiz Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <div className="modal-body">
          <h2 className="modal-title">Generate AI Quiz</h2>
          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label className="field-label">Course</label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="input-field w-full"
                required
                disabled={coursesLoading || generating}
              >
                <option value="">Select a course</option>
                {!coursesLoading && courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title || c.code || 'Course'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Number of Questions</label>
              <input
                type="number"
                value={numQuestions}
                onChange={(e) => setNumQuestions(parseInt(e.target.value) || 5)}
                min="1"
                max="20"
                className="input-field w-full"
                disabled={generating}
              />
            </div>
            <button
              type="submit"
              disabled={generating || !courseId}
              className="btn-primary w-full"
            >
              {generating ? <Spinner size="w-4 h-4" className="mr-2" /> : 'Generate Quiz'}
            </button>
          </form>
        </div>
      </Modal>
    </div>
  );
}