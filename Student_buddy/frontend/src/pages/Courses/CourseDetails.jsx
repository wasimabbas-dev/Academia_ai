import { Link, useParams } from 'react-router-dom';
import { useCourses } from '../../hooks/useCourses';
import CourseCard from '../../components/domain/CourseCard';
import { useTaskForm } from '../../hooks/useTaskForm';
import TaskForm from '../../components/forms/TaskForm';
import { EmptyState, Button, Card, Badge, Modal } from '../../components/ui';
import { Plus, AlertCircle, BookOpen } from 'lucide-react';
import { formatDate } from '../../lib/format';

export default function CourseDetails() {
  const { id } = useParams();
  const { data, loading, error, refetch } = useCourses();
  const { openTaskForm, taskFormOpen, closeTaskForm } = useTaskForm();

  const course = data.find((c) => c._id === id);

  if (loading) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center h-96">
          <Spinner size="w-8 h-8" />
          <p className="mt-4 text-body-sm text-mute">Loading course...</p>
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
          <h3 className="text-lg font-semibold text-ink mb-2">Unable to load course</h3>
          <p className="text-body-sm text-mute mb-6">{error}</p>
          <Button variant="primary" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }
  if (!course) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center text-center py-20">
          <div className="w-16 h-16 rounded-full bg-forest-50 flex items-center justify-center text-mute mb-4">
            <BookOpen className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-ink mb-2">Course not found</h3>
          <p className="text-body-sm text-mute mb-6">The course you're looking for doesn't exist.</p>
          <Button variant="primary" asChild>
            <Link to="/courses">Back to Courses</Link>
          </Button>
        </div>
      </div>
    );
  }

  const tasks = course.tasks || [];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">{course.title}</h1>
          <p className="page-description">{course.code || 'No course code'}</p>
        </div>
        <Button variant="primary" onClick={() => openTaskForm()}>
          <span className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Task
          </span>
        </Button>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          <Card>
            <div className="section-header mb-5">
              <h3 className="section-title">Tasks ({tasks.length})</h3>
            </div>
            <div className="space-y-3">
              {tasks.length === 0 ? (
                <EmptyState title="No tasks" subtitle="Add a task for this course." />
              ) : (
                tasks.map((task) => (
                  <div key={task._id} className="card-interactive p-4 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-ink">{task.title}</h4>
                      <p className="text-body-xs text-mute">{task.type} • Due {formatDate(task.dueDate)}</p>
                    </div>
                    <Badge variant={task.status === 'completed' ? 'success' : 'warning'}>
                      {task.status}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      {taskFormOpen && (
        <Modal isOpen={taskFormOpen} onClose={() => closeTaskForm()}>
          <div className="modal-body">
            <h2 className="modal-title">Add Task</h2>
            <TaskForm courses={[course]} onSuccess={() => { closeTaskForm(); refetch(); }} />
          </div>
        </Modal>
      )}
    </div>
  );
}