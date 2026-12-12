import { Link, useParams } from 'react-router-dom';
import { useCourses } from '../../hooks/useCourses';
import { useTaskForm } from '../../hooks/useTaskForm';
import TaskForm from '../../components/forms/TaskForm';
import { EmptyState, Button, Card, Badge, Modal } from '../../components/ui';
import { Spinner } from '../../components/ui/Spinner';
import {
  Plus,
  AlertCircle,
  BookOpen,
  FileText,
  CheckSquare,
  Calendar,
} from 'lucide-react';
import { formatDate } from '../../lib/format';
import { useTasks } from '../../hooks/useTasks';
import { useMaterials } from '../../hooks/useMaterials';
import { Link as RouterLink } from 'react-router-dom';

export default function CourseDetails() {
  const { id } = useParams();
  const { data, loading, error, refetch } = useCourses();
  const { data: allTasks = [] } = useTasks();
  const { data: allMaterials = [] } = useMaterials();
  const { openTaskForm, taskFormOpen, closeTaskForm } = useTaskForm();

  const course = data.find((c) => c._id === id);

  if (loading) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center h-96 gap-3">
          <Spinner size="w-8 h-8" />
          <p className="text-body-sm text-mute">Loading course…</p>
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
            Unable to load course
          </h3>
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
          <div className="w-16 h-16 rounded-full bg-forest-50 flex items-center justify-center text-forest-700 mb-4">
            <BookOpen className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-ink mb-2">
            Course not found
          </h3>
          <p className="text-body-sm text-mute mb-6">
            The course you&apos;re looking for doesn&apos;t exist.
          </p>
          <Link
            to="/courses"
            className="btn-primary !px-4 !py-2.5 font-medium text-body-sm"
          >
            Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  const tasks = allTasks.filter((task) => String(task.course?._id || task.course) === id);
  const materials = allMaterials.filter((material) => String(material.course?._id || material.course) === id);

  return (
    <div className="page-container">
      {/* Breadcrumb + header */}
      <div className="mb-2">
        <Link
          to="/courses"
          className="inline-flex items-center gap-1 text-xs font-medium text-mute hover:text-forest-700 transition-colors"
        >
          ← All courses
        </Link>
      </div>

      <div className="page-header">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="terra">{course.code || 'NO-CODE'}</Badge>
            {course.instructor && (
              <span className="text-[11px] text-mute truncate">
                {course.instructor}
              </span>
            )}
          </div>
          <h1 className="page-title truncate">{course.title}</h1>
        </div>
        <Button variant="primary" onClick={() => openTaskForm()}>
          <span className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Task
          </span>
        </Button>
      </div>

      {/* Course metadata tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="card p-5">
          <div className="w-9 h-9 rounded-lg bg-forest-100 text-forest-700 flex items-center justify-center mb-3">
            <CheckSquare className="w-4 h-4" />
          </div>
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
            Tasks
          </p>
          <p className="font-serif text-2xl font-bold text-ink mt-1">
            {tasks.length}
          </p>
        </div>
        <div className="card p-5">
          <div className="w-9 h-9 rounded-lg bg-terra-100 text-terra-700 flex items-center justify-center mb-3">
            <FileText className="w-4 h-4" />
          </div>
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
            Materials
          </p>
          <p className="font-serif text-2xl font-bold text-ink mt-1">
            {course.materialCount || 0}
          </p>
        </div>
        <div className="card p-5">
          <div className="w-9 h-9 rounded-lg bg-sage-200 text-sage-500 flex items-center justify-center mb-3">
            <Calendar className="w-4 h-4" />
          </div>
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
            Created
          </p>
          <p className="font-serif text-lg font-bold text-ink mt-1">
            {formatDate(course.createdAt)}
          </p>
        </div>
      </div>

      {/* Tasks panel */}
      <Card>
        <div className="flex items-center justify-between mb-5">
          <h3 className="section-title">Tasks</h3>
          <span className="text-[11px] text-mute">
            {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
          </span>
        </div>

        {tasks.length === 0 ? (
          <EmptyState
            title="No tasks yet"
            subtitle="Add a task for this course to get started."
            action={{ label: 'Add Task', onClick: () => openTaskForm() }}
            icon={<CheckSquare className="w-10 h-10 text-forest-700" />}
          />
        ) : (
          <div className="space-y-2.5">
            {tasks.map((task) => (
              <div
                key={task._id}
                className="flex items-center justify-between gap-3 p-4 rounded-xl border border-border bg-white hover:bg-forest-50 hover:border-forest-200 transition-colors"
              >
                <div className="min-w-0">
                  <h4 className="font-bold text-ink truncate">
                    {task.title}
                  </h4>
                  <p className="text-body-xs text-mute mt-0.5">
                    {task.type} • Due {formatDate(task.dueDate)}
                  </p>
                </div>
                <Badge
                  variant={task.status === 'completed' ? 'success' : 'warning'}
                  className="shrink-0"
                >
                  {task.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="mt-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div><h3 className="section-title">Study materials</h3><p className="mt-1 text-xs text-mute">PDFs uploaded to this course.</p></div>
          <RouterLink to="/materials/upload" className="btn-secondary !px-3 !py-2 text-xs">Upload PDF</RouterLink>
        </div>
        {materials.length ? <div className="divide-y divide-border">{materials.map((material) => <div key={material._id} className="flex items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="truncate text-sm font-medium text-ink">{material.fileName}</p><p className="mt-0.5 text-xs text-mute">{material.pageCount || 0} pages · {material.chunkCount || 0} searchable sections</p></div><RouterLink to="/materials" className="text-xs font-medium text-forest-700 hover:underline">Open materials</RouterLink></div>)}</div> : <EmptyState title="No PDFs uploaded" subtitle="Upload lecture slides or notes to enable source-grounded AI answers." action={{ label: 'Upload material', onClick: () => { window.location.href = '/materials/upload'; } }} icon={<FileText className="h-8 w-8 text-forest-700" />} />}
      </Card>

      {taskFormOpen && (
        <Modal isOpen={taskFormOpen} onClose={() => closeTaskForm()}>
          <div className="modal-body">
            <h2 className="modal-title mb-4">Add Task</h2>
            <TaskForm
              courses={[course]}
              onSuccess={() => {
                closeTaskForm();
                refetch();
              }}
            />
          </div>
        </Modal>
      )}
    </div>
  );
}
