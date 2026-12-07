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
        <div className="flex flex-col items-center justify-center h-96">
          <p className="mt-4 text-body-sm text-mute">Loading tasks...</p>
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
          <h3 className="text-lg font-semibold text-ink mb-2">Unable to load tasks</h3>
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
          <h1 className="page-title">All Tasks</h1>
          <p className="page-description">Manage your assignments and deadlines.</p>
        </div>
        <Button variant="primary" onClick={() => setModalOpen(true)}>
          <span className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Task
          </span>
        </Button>
      </div>

      <div className="stats-grid mb-6">
        <div className="card p-5 flex items-center justify-between"><div><p className="text-body-sm text-mute">Total tasks</p><p className="text-2xl font-bold">{data.length}</p></div><ListTodo className="w-8 h-8 text-forest-500" /></div>
        <div className="card p-5 flex items-center justify-between"><div><p className="text-body-sm text-mute">Pending</p><p className="text-2xl font-bold">{data.filter((task) => task.status !== 'completed').length}</p></div><Clock3 className="w-8 h-8 text-warning-text" /></div>
        <div className="card p-5 flex items-center justify-between"><div><p className="text-body-sm text-mute">Completed</p><p className="text-2xl font-bold">{data.filter((task) => task.status === 'completed').length}</p></div><CheckCircle2 className="w-8 h-8 text-success-dark" /></div>
      </div>

      <div className="space-y-3">
        {data.length === 0 ? (
          <EmptyState title="No tasks yet" subtitle="Create your first task to organize your academic work." />
        ) : (
          data.map((task) => (
            <TaskItem key={task._id} task={task} onUpdate={updateTask} onDelete={deleteTask} />
          ))
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <div className="modal-body">
          <h2 className="modal-title mb-4">Create task</h2>
          <TaskForm courses={courses} onSuccess={async () => { setModalOpen(false); await refetch(); }} />
        </div>
      </Modal>
    </div>
  );
}
