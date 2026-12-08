import { useTimetable } from '../hooks/useTimetable';
import { EmptyState, Button, Modal, Spinner, useToast } from '../components/ui';
import { Plus, AlertCircle, Calendar, Trash2, MapPin } from 'lucide-react';
import { useState } from 'react';
import { useCourses } from '../hooks/useCourses';
import TimetableForm from '../components/forms/TimetableForm';
import { timetableAPI } from '../api/timetable';

export default function Timetable() {
  const { data, loading, error, refetch } = useTimetable();
  const { data: courses } = useCourses();
  const [modalOpen, setModalOpen] = useState(false);
  const { addToast } = useToast();
  const days = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  const deleteEntry = async (entry) => {
    if (!window.confirm('Delete this timetable entry?')) return;
    try {
      await timetableAPI.delete(entry._id);
      await refetch();
      addToast('Timetable entry deleted', 'success');
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Failed to delete entry',
        'error'
      );
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="flex flex-col items-center justify-center h-96 gap-3">
          <Spinner size="w-8 h-8" />
          <p className="text-body-sm text-mute">Loading timetable…</p>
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
            Unable to load timetable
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
          <h1 className="page-title">Timetable</h1>
          <p className="page-description">Your weekly class schedule.</p>
        </div>
        <Button variant="primary" onClick={() => setModalOpen(true)}>
          <span className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Entry
          </span>
        </Button>
      </div>

      {data.length === 0 ? (
        <EmptyState
          title="No timetable entries"
          subtitle="Add your classes to stay organized."
          action={{ label: 'Add Entry', onClick: () => setModalOpen(true) }}
          icon={<Calendar className="w-12 h-12 text-forest-700" />}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {days.map((day) => {
            const entries = data.filter((entry) => entry.day === day);
            return (
              <section key={day} className="card p-4 min-h-[12rem] flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-semibold text-ink flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-forest-700" />
                    {day}
                  </h2>
                  <span className="text-[10px] font-semibold text-mute">
                    {entries.length}
                  </span>
                </div>

                {entries.length === 0 ? (
                  <p className="text-sm text-mute my-auto text-center">
                    No classes
                  </p>
                ) : (
                  <div className="space-y-2">
                    {entries.map((entry) => (
                      <div
                        key={entry._id}
                        className="rounded-lg border border-border bg-forest-50 p-3 hover:bg-forest-100 transition-colors"
                      >
                        <div className="flex justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-ink text-sm truncate">
                              {typeof entry.course === 'object'
                                ? entry.course.title
                                : 'Course'}
                            </p>
                            <p className="text-[11px] text-mute mt-1">
                              {entry.startTime} – {entry.endTime}
                            </p>
                            {entry.room && (
                              <p className="text-[11px] text-mute flex items-center gap-1 mt-0.5 truncate">
                                <MapPin className="w-3 h-3 shrink-0" />
                                {entry.room}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteEntry(entry)}
                            className="h-7 w-7 flex items-center justify-center rounded-lg hover:bg-error-light text-error-dark transition-colors shrink-0"
                            title="Delete entry"
                            aria-label="Delete timetable entry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <div className="modal-body">
          <h2 className="modal-title mb-4">Add timetable entry</h2>
          <TimetableForm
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