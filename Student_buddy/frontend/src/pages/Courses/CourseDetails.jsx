import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import { useCourses } from '../../hooks/useCourses';
import { useTaskForm } from '../../hooks/useTaskForm';
import TaskForm from '../../components/forms/TaskForm';
import { EmptyState, Button, Badge, Modal } from '../../components/ui';
import { Spinner } from '../../components/ui/Spinner';
import {
  Plus,
  AlertCircle,
  BookOpen,
  FileText,
  CheckSquare,
  Calendar,
  LayoutGrid,
  List,
} from 'lucide-react';
import { formatDate } from '../../lib/format';
import { useTasks } from '../../hooks/useTasks';
import { useMaterials } from '../../hooks/useMaterials';
import { Link as RouterLink } from 'react-router-dom';

export default function CourseDetails() {
  const { id } = useParams();
  const { data, loading, error, refetch } = useCourses();
  const { data: allTasks = [], refetch: refetchTasks } = useTasks();
  const { data: allMaterials = [] } = useMaterials();
  const { openTaskForm, taskFormOpen, closeTaskForm } = useTaskForm();
  const [layout, setLayout] = useState('list');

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
                <span className="text-sm font-medium text-mute truncate">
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
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-[var(--surface)] px-4 py-3">
        <div className="flex items-center gap-4 text-sm"><span><strong className="text-ink">{tasks.length}</strong><span className="ml-1.5 text-mute">tasks</span></span><span className="h-4 border-l border-border" /><span><strong className="text-ink">{materials.length}</strong><span className="ml-1.5 text-mute">materials</span></span><span className="h-4 border-l border-border" /><span className="flex items-center gap-1.5 text-mute"><Calendar className="h-4 w-4" />Added {formatDate(course.createdAt)}</span></div>
        <div className="inline-flex rounded-lg border border-border p-0.5" role="group" aria-label="Choose course content layout"><button type="button" aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')} title="Grid view" className={'flex h-9 w-9 items-center justify-center rounded-md ' + (layout === 'grid' ? 'bg-[var(--background)] text-ink' : 'text-mute hover:text-ink')}><LayoutGrid className="h-4 w-4" /></button><button type="button" aria-pressed={layout === 'list'} onClick={() => setLayout('list')} title="Rows view" className={'flex h-9 w-9 items-center justify-center rounded-md ' + (layout === 'list' ? 'bg-[var(--background)] text-ink' : 'text-mute hover:text-ink')}><List className="h-4 w-4" /></button></div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
      <section className="min-w-0 rounded-xl border border-border bg-[var(--surface)] p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3"><div><h2 className="text-base font-semibold text-ink">Tasks</h2><p className="mt-0.5 text-xs text-mute">{tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} for this course</p></div><Button variant="secondary" onClick={() => openTaskForm()}><Plus className="mr-1.5 h-4 w-4" /><span className="hidden sm:inline">Add task</span><span className="sm:hidden">Add</span></Button></div>
        {tasks.length === 0 ? (
          <EmptyState
            title="No tasks yet"
            subtitle="Add a task for this course to get started."
            action={{ label: 'Add Task', onClick: () => openTaskForm() }}
            icon={<CheckSquare className="w-10 h-10 text-forest-700" />}
          />
        ) : (
          <div className={layout === 'grid' ? 'grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2' : 'divide-y divide-border'}>
            {tasks.map((task) => (
              <div
                key={task._id}
                className={'flex min-w-0 items-center justify-between gap-3 ' + (layout === 'grid' ? 'rounded-lg border border-border p-3' : 'py-3')}
              >
                <div className="min-w-0">
                  <h4 className="truncate text-sm font-medium text-ink">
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
      </section>

      <section className="min-w-0 rounded-xl border border-border bg-[var(--surface)] p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
          <div><h2 className="text-base font-semibold text-ink">Study materials</h2><p className="mt-0.5 text-xs text-mute">Course PDFs and lecture notes</p></div>
          <RouterLink to="/materials/upload" className="btn-secondary !px-3 !py-2 text-xs">Upload</RouterLink>
        </div>
        {materials.length ? <div className={layout === 'grid' ? 'grid gap-2 xl:grid-cols-2' : 'divide-y divide-border'}>{materials.map((material) => <div key={material._id} className={'flex min-w-0 items-center justify-between gap-3 ' + (layout === 'grid' ? 'rounded-lg border border-border p-3' : 'py-3')}><div className="flex min-w-0 items-center gap-2.5"><FileText className="h-4 w-4 shrink-0 text-blue-700" /><div className="min-w-0"><p className="truncate text-sm font-medium text-ink">{material.fileName}</p><p className="mt-0.5 text-xs text-mute">{material.pageCount || 0} pages · {material.chunkCount || 0} searchable sections</p></div></div><RouterLink to="/materials" className="shrink-0 text-xs font-medium text-forest-700 hover:underline">Open</RouterLink></div>)}</div> : <EmptyState title="No PDFs uploaded" subtitle="Add lecture slides or notes to use course-grounded AI answers." action={{ label: 'Upload material', onClick: () => { window.location.href = '/materials/upload'; } }} icon={<FileText className="h-8 w-8 text-forest-700" />} />}
      </section>
      </div>

      {taskFormOpen && (
        <Modal isOpen={taskFormOpen} onClose={() => closeTaskForm()}>
          <div className="modal-body">
            <h2 className="modal-title mb-4">Add Task</h2>
            <TaskForm
              courses={[course]}
              onSuccess={() => {
                closeTaskForm();
                refetch();
                refetchTasks();
              }}
            />
          </div>
        </Modal>
      )}
    </div>
  );
}
