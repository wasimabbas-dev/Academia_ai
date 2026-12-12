import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useQuizzes } from '../../hooks/useQuizzes';
import { useCourses } from '../../hooks/useCourses';
import { quizAPI } from '../../api/quizzes';
import QuizCard from '../../components/domain/QuizCard';
import {
  EmptyState,
  Button,
  Modal,
  Spinner,
  useToast,
} from '../../components/ui';
import {
  Sparkles,
  AlertCircle,
  Plus,
  GraduationCap,
} from 'lucide-react';

export default function QuizzesList() {
  const { data, loading, error, refetch } = useQuizzes();
  const { data: courses, loading: coursesLoading } = useCourses();
  const [modalOpen, setModalOpen] = useState(false);
  const [courseId, setCourseId] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [generating, setGenerating] = useState(false);
  const [courseFilter, setCourseFilter] = useState('');
  const [startQuiz, setStartQuiz] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  const { addToast } = useToast();

  if (loading) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center h-96 gap-3">
          <Spinner size="w-8 h-8" />
          <p className="text-body-sm text-mute">Loading quizzes…</p>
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
            Unable to load quizzes
          </h3>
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
    const count = Number(numQuestions);
    if (!Number.isInteger(count) || count < 1 || count > 20) {
      addToast('Choose between 1 and 20 questions', 'error');
      return;
    }
    setGenerating(true);
    try {
      const response = await quizAPI.generate({ courseId, numQuestions: count });
      addToast('Quiz generated successfully', 'success');
      setModalOpen(false);
      setNumQuestions(5);
      setCourseId('');
      await refetch();
      setStartQuiz(response.data?.quiz || null);
    } catch (err) {
      addToast(err.response?.data?.message || 'Quiz generation failed', 'error');
      await refetch();
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await quizAPI.delete(deleteTarget._id);
      addToast('Quiz deleted.', 'success');
      setDeleteTarget(null);
      await refetch();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not delete this quiz.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Quizzes</h1>
          <p className="page-description">
            Take and review quizzes generated from your course materials.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Generate Quiz
            </span>
          </Button>
          <Link
            to="/materials/upload"
            className="btn-secondary px-4 py-2.5 text-sm"
          >
            <span className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Upload Material
            </span>
          </Link>
        </div>
      </div>

      {data.length > 0 && (
        <div className="mb-6 max-w-xs">
          <label className="field-label" htmlFor="quiz-course-filter">
            Filter by course
          </label>
          <select
            id="quiz-course-filter"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="input-field !py-2.5 w-full"
          >
            <option value="">All courses</option>
            {courses.map((course) => (
              <option key={course._id} value={course._id}>
                {course.title}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="space-y-8">
        {(() => {
          const filtered = courseFilter
            ? data.filter(
                (quiz) => (quiz.course?._id || quiz.course) === courseFilter
              )
            : data;

          if (filtered.length === 0) {
            return (
              <EmptyState
                title="No quizzes yet"
                subtitle="Generate your first quiz from course materials."
                action={{
                  label: 'Generate Quiz',
                  onClick: () => setModalOpen(true),
                }}
                icon={<GraduationCap className="w-12 h-12 text-forest-700" />}
              />
            );
          }

          return Object.values(
            filtered.reduce((groups, quiz) => {
              const key = quiz.course?.title || 'Uncategorized';
              if (!groups[key]) groups[key] = [];
              groups[key].push(quiz);
              return groups;
            }, {})
          ).map((quizzes) => {
            const groupTitle = quizzes[0].course?.title || 'Uncategorized';
            return (
              <section key={groupTitle}>
                <div className="flex items-center gap-2 mb-3">
                  <GraduationCap className="w-4 h-4 text-forest-700" />
                  <h2 className="font-serif text-base font-bold text-ink">
                    {groupTitle}
                  </h2>
                  <span className="text-[11px] text-mute">
                    {quizzes.length}
                  </span>
                </div>
                <div className="card-grid">
                  {quizzes.map((quiz) => (
                    <QuizCard key={quiz._id} quiz={quiz} onDelete={setDeleteTarget} />
                  ))}
                </div>
              </section>
            );
          });
        })()}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <div className="modal-body">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#6366F1] flex items-center justify-center text-white shadow-md shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <h2 className="modal-title !mb-0">Generate AI Quiz</h2>
          </div>

          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label className="field-label" htmlFor="gen-course">
                Course
              </label>
              <select
                id="gen-course"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="input-field w-full"
                required
                disabled={coursesLoading || generating}
              >
                <option value="">Select a course</option>
                {!coursesLoading &&
                  courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title || c.code || 'Course'}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="gen-num">
                Number of Questions
              </label>
              <input
                id="gen-num"
                type="number"
                value={numQuestions}
                onChange={(e) => setNumQuestions(e.target.value === '' ? '' : Number(e.target.value))}
                min="1"
                max="20"
                className="input-field w-full"
                disabled={generating}
              />
              <p className="field-helper">
                Between 1 and 20 questions.
              </p>
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setModalOpen(false)}
                disabled={generating}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={generating || !courseId}
              >
                {generating ? (
                  <span className="inline-flex items-center gap-2">
                    <Spinner size="w-4 h-4" />
                    Generating…
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Generate Quiz
                  </span>
                )}
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      <Modal isOpen={Boolean(startQuiz)} onClose={() => setStartQuiz(null)}>
        <div className="p-6 sm:p-7">
          <div className="w-11 h-11 rounded-xl bg-forest-50 text-forest-700 flex items-center justify-center mb-5"><GraduationCap className="w-5 h-5" /></div>
          <h2 className="text-xl font-semibold text-ink">Your quiz is ready</h2>
          <p className="text-sm text-mute mt-2">{startQuiz?.title} · {startQuiz?.questions?.length || 0} questions</p>
          <p className="text-sm text-ink mt-5">Would you like to start now?</p>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-7">
            <Button variant="secondary" onClick={() => setStartQuiz(null)}>Later</Button>
            <Button onClick={() => { const quiz = startQuiz; setStartQuiz(null); navigate(`/quizzes/${quiz._id}/attempt`); }}>Start quiz</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
        <div className="p-6 sm:p-7">
          <div className="w-11 h-11 rounded-xl bg-error-light text-error-dark flex items-center justify-center mb-5"><AlertCircle className="w-5 h-5" /></div>
          <h2 className="text-xl font-semibold text-ink">Delete this quiz?</h2>
          <p className="text-sm text-mute mt-2"><span className="font-medium text-ink">{deleteTarget?.title}</span> and its recorded score will be permanently removed.</p>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-7">
            <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete} disabled={deleting}>{deleting ? <><Spinner size="w-4 h-4" />Deleting…</> : 'Delete quiz'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
