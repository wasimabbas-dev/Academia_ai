import { Spinner } from '../../components/ui/Spinner';
import { AlertCircle, BookOpen, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useCourses } from '../../hooks/useCourses';
import CourseForm from '../../components/forms/CourseForm';
import CourseCard from '../../components/domain/CourseCard';
import { EmptyState, Button, Modal, useToast } from '../../components/ui';
import { courseAPI } from '../../api/courses';

export default function CoursesList() {
  const { data, loading, error, refetch } = useCourses();
  const [formTarget, setFormTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [query, setQuery] = useState('');
  const [deleting, setDeleting] = useState(false);
  const { addToast } = useToast();
  const visibleCourses = useMemo(() => data.filter((course) => `${course.title} ${course.code || ''} ${course.instructor || ''}`.toLowerCase().includes(query.trim().toLowerCase())), [data, query]);

  const deleteCourse = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await courseAPI.delete(deleteTarget._id);
      setDeleteTarget(null);
      await refetch();
      addToast('Course and its linked academic records were deleted.', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not delete this course.', 'error');
    } finally { setDeleting(false); }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center h-96 gap-3">
          <Spinner size="w-8 h-8" />
          <p className="text-body-sm text-mute">Loading courses…</p>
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
            Unable to load courses
          </h3>
          <p className="text-body-sm text-mute mb-6">{error}</p>
          <Button variant="primary" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Courses</h1>
          <p className="page-description">
            {data.length > 0
              ? `${data.length} ${data.length === 1 ? 'course' : 'courses'} in your library`
              : 'Manage your academic courses and materials.'}
          </p>
        </div>
        <Button variant="primary" onClick={() => setFormTarget({})}>
          <span className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Course
          </span>
        </Button>
      </div>

      {formTarget && (
        <Modal isOpen={Boolean(formTarget)} onClose={() => setFormTarget(null)}>
          <div className="modal-body">
            <h2 className="modal-title mb-4">{formTarget._id ? 'Edit course' : 'Add course'}</h2>
            <CourseForm
              key={formTarget._id || 'new-course'}
              initialData={formTarget._id ? formTarget : null}
              onSuccess={() => {
                setFormTarget(null);
                refetch();
              }}
            />
          </div>
        </Modal>
      )}

      {data.length > 0 && <label className="relative mb-5 block max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search courses" className="input-field !py-2.5 !pl-10" aria-label="Search courses" />
      </label>}

      {visibleCourses.length === 0 ? (
        <EmptyState
          title={data.length ? 'No matching courses' : 'No courses yet'}
          subtitle={data.length ? 'Try another course name or code.' : 'Add your first course to get started.'}
          action={!data.length ? { label: 'Create course', onClick: () => setFormTarget({}) } : undefined}
          icon={<BookOpen className="w-12 h-12 text-forest-700" />}
        />
      ) : (
        <div className="card-grid">
          {visibleCourses.map((course) => (
            <CourseCard key={course._id} course={course} onEdit={setFormTarget} onDelete={setDeleteTarget} />
          ))}
        </div>
      )}
      <Modal isOpen={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
        <div className="p-6 sm:p-7">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-error-light text-error-dark"><Trash2 className="h-5 w-5" /></div>
          <h2 className="text-xl font-semibold text-ink">Delete {deleteTarget?.title}?</h2>
          <p className="mt-2 text-sm leading-6 text-mute">This removes the course and its linked tasks, quizzes, timetable entries, syllabus and study materials. This action cannot be undone.</p>
          <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>Keep course</Button><Button variant="danger" disabled={deleting} onClick={deleteCourse}>{deleting ? 'Deleting…' : 'Delete course'}</Button></div>
        </div>
      </Modal>
    </div>
  );
}
