import { useState } from 'react';
import { EmptyState, Button, Modal, Spinner } from '../components/ui';
import { Plus, AlertCircle, CheckCircle2, Clock3, ListTodo } from 'lucide-react';
import { useTasks } from '../hooks/useTasks';
import { useCourses } from '../hooks/useCourses';
import TaskForm from '../components/forms/TaskForm';
import TaskItem from '../components/domain/TaskItem';
import { taskAPI } from '../api/tasks';
import { useToast } from '../components/ui/Toast';

export default function Tasks() {
  const { data, loading, error, refetch } = useTasks();
  const { data: courses } = useCourses();
  const [modalOpen, setModalOpen] = useState(false);
  const { addToast } = useToast();

  const updateTask = async (task, patch) => {
    try {
      await taskAPI.update(task._id, patch);
      await refetch();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update task', 'error');
    }
  };

  const deleteTask = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await taskAPI.delete(task._id);
      await refetch();
      addToast('Task deleted', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete task', 'error');
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center h-96 gap-3">
          <Spinner size="w-8 h-8" />
          <p className="text-body-sm text-mute">Loading tasks…</p>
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
            Unable to load tasks
          </h3>
          <p className="text-body-sm text-mute mb-6">{error}</p>
          <Button variant="primary" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const pendingCount = data.filter((t) => t.status !== 'completed').length;
  const completedCount = data.filter((t) => t.status === 'completed').length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">All Tasks</h1>
          <p className="page-description">
            Manage your assignments and deadlines.
          </p>
        </div>
        <Button variant="primary" onClick={() => setModalOpen(true)}>
          <span className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Task
          </span>
        </Button>
      </div>

      <div className="stats-grid mb-6">
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
              Total tasks
            </p>
            <p className="font-serif text-2xl font-bold text-ink mt-1">
              {data.length}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-700 flex items-center justify-center">
            <ListTodo className="w-5 h-5" />
          </div>
        </div>
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
              Pending
            </p>
            <p className="font-serif text-2xl font-bold text-ink mt-1">
              {pendingCount}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-warning-light text-warning-text flex items-center justify-center">
            <Clock3 className="w-5 h-5" />
          </div>
        </div>
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
              Completed
            </p>
            <p className="font-serif text-2xl font-bold text-ink mt-1">
              {completedCount}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-success-light text-success-text flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {data.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          subtitle="Create your first task to organize your academic work."
          action={{ label: 'Add Task', onClick: () => setModalOpen(true) }}
          icon={<ListTodo className="w-12 h-12 text-forest-700" />}
        />
      ) : (
        <div className="space-y-3">
          {data.map((task) => (
            <TaskItem
              key={task._id}
              task={task}
              onUpdate={updateTask}
              onDelete={deleteTask}
            />
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <div className="modal-body">
          <h2 className="modal-title mb-4">Create task</h2>
          <TaskForm
            courses={courses}
            onSuccess={async () => {
              setModalOpen(false);
              await refetch();
            }}
          />
        </div>
      </Modal>
    </div>
  );
}