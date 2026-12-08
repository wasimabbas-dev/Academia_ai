import { Spinner } from '../../components/ui/Spinner';
import { AlertCircle, BookOpen, Plus } from 'lucide-react';
import { useState } from 'react';
import { useCourses } from '../../hooks/useCourses';
import CourseForm from '../../components/forms/CourseForm';
import CourseCard from '../../components/domain/CourseCard';
import { EmptyState, Button, Modal } from '../../components/ui';

export default function CoursesList() {
  const { data, loading, error, refetch } = useCourses();
  const [showForm, setShowForm] = useState(false);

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
        <Button variant="primary" onClick={() => setShowForm(true)}>
          <span className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Course
          </span>
        </Button>
      </div>

      {showForm && (
        <Modal isOpen={showForm} onClose={() => setShowForm(false)}>
          <div className="modal-body">
            <h2 className="modal-title mb-4">Add Course</h2>
            <CourseForm
              onSuccess={() => {
                setShowForm(false);
                refetch();
              }}
            />
          </div>
        </Modal>
      )}

      {data.length === 0 ? (
        <EmptyState
          title="No courses yet"
          subtitle="Add your first course to get started."
          action={{ label: 'Create Course', onClick: () => setShowForm(true) }}
          icon={<BookOpen className="w-12 h-12 text-forest-700" />}
        />
      ) : (
        <div className="card-grid">
          {data.map((course) => (
            <CourseCard key={course._id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}