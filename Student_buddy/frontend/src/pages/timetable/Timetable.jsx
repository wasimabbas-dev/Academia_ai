import { useTimetable } from '../../hooks/useTimetable';
import { Button, Modal, Spinner, useToast } from '../../components/ui';
import { Plus, AlertCircle, Calendar, Trash2, MapPin, BookOpen, CalendarPlus, LayoutGrid, List } from 'lucide-react';
import { useState } from 'react';
import { useCourses } from '../../hooks/useCourses';
import TimetableForm from '../../components/forms/TimetableForm';
import { timetableAPI } from '../../api/timetable';
import { Link } from 'react-router-dom';

export default function Timetable() {
  const { data, loading, error, refetch } = useTimetable();
  const { data: courses = [], refetch: refetchCourses } = useCourses();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [layout, setLayout] = useState('grid');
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

  const scheduleCourse = (courseId = '') => {
    setSelectedCourseId(courseId);
    setModalOpen(true);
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
        <div className="flex items-center gap-2"><div className="inline-flex rounded-lg border border-border p-0.5" role="group" aria-label="Choose timetable layout"><button type="button" aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')} title="Grid view" className={'flex h-9 w-9 items-center justify-center rounded-md ' + (layout === 'grid' ? 'bg-[var(--surface)] text-ink' : 'text-mute')}><LayoutGrid className="h-4 w-4" /></button><button type="button" aria-pressed={layout === 'list'} onClick={() => setLayout('list')} title="Rows view" className={'flex h-9 w-9 items-center justify-center rounded-md ' + (layout === 'list' ? 'bg-[var(--surface)] text-ink' : 'text-mute')}><List className="h-4 w-4" /></button></div><Button variant="primary" onClick={() => scheduleCourse()} aria-label="Add timetable entry" title="Add entry"><span className="flex items-center gap-2"><Plus className="w-4 h-4" /><span className="hidden sm:inline">Add entry</span></span></Button></div>
      </div>

      <section className="mb-6 rounded-2xl border border-border bg-white p-4 shadow-card sm:p-5" aria-labelledby="my-timetable-courses">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 id="my-timetable-courses" className="text-base font-semibold text-ink">My courses</h2><p className="mt-1 text-xs text-mute">Every course in your Courses list appears here. Set class days and times for the ones that are not scheduled yet.</p></div>
          <span className="w-fit rounded-full bg-forest-50 px-3 py-1 text-xs font-medium text-forest-800">{data.length ? `${courses.filter((course) => data.some((entry) => String(entry.course?._id || entry.course) === String(course._id))).length} of ${courses.length} scheduled` : `0 of ${courses.length} scheduled`}</span>
        </div>
        {courses.length ? <div className={layout === 'grid' ? 'grid gap-2 sm:grid-cols-2 xl:grid-cols-3' : 'divide-y divide-border'}>{courses.map((course) => {
          const sessions = data.filter((entry) => String(entry.course?._id || entry.course) === String(course._id));
          const daysForCourse = [...new Set(sessions.map((entry) => entry.day))];
          return <article key={course._id} className={'min-w-0 ' + (layout === 'grid' ? 'rounded-lg border border-border p-3' : 'flex flex-wrap items-center justify-between gap-3 py-3')}>
            <div className="flex min-w-0 items-center gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--background)] text-mute"><BookOpen className="h-4 w-4" /></span><div className="min-w-0"><h3 className="truncate text-sm font-medium text-ink">{course.title}</h3><p className="mt-0.5 truncate text-xs text-mute">{course.code || course.instructor || 'Course'}{layout === 'list' && sessions.length ? ` · ${daysForCourse.map((day) => day.slice(0,3)).join(', ')}` : ''}</p></div><span className={'ml-auto shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ' + (sessions.length ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800')}>{sessions.length ? `${sessions.length} ${sessions.length === 1 ? 'session' : 'sessions'}` : 'Not scheduled'}</span></div>
            {layout === 'grid' && sessions.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{daysForCourse.map((day) => <span key={day} className="rounded border border-border px-1.5 py-0.5 text-[10px] text-mute">{day.slice(0, 3)}</span>)}</div>}
            <button type="button" onClick={() => scheduleCourse(course._id)} className={layout === 'grid' ? 'mt-2 inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-forest-800 hover:text-forest-900' : 'inline-flex min-h-9 shrink-0 items-center gap-1.5 text-xs font-medium text-forest-800 hover:text-forest-900'}><CalendarPlus className="h-3.5 w-3.5" />{sessions.length ? 'Add time' : 'Schedule'}</button>
          </article>;
        })}</div> : <div className="rounded-xl border border-dashed border-border p-5 text-center"><p className="text-sm font-medium text-ink">No courses added yet</p><p className="mt-1 text-xs text-mute">Add your regular courses first, or create an extra course while adding a timetable entry.</p><Link to="/courses" className="mt-3 inline-block text-xs font-medium text-forest-800 hover:underline">Open Courses</Link></div>}
      </section>

        <div className="mb-3"><h2 className="text-base font-semibold text-ink">Weekly schedule</h2><p className="mt-0.5 text-xs text-mute">Classes grouped by day</p></div>
        <div className={layout === 'grid' ? 'grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4' : 'divide-y divide-border'}>
          {days.map((day) => {
            const entries = data.filter((entry) => entry.day === day);
            return (
              <section key={day} className={layout === 'grid' ? 'flex min-w-0 flex-col rounded-lg border border-border bg-[var(--surface)] p-3' : 'flex min-w-0 flex-wrap items-center gap-3 py-3'}>
                <div className={layout === 'grid' ? 'mb-2 flex items-center justify-between' : 'flex w-24 shrink-0 items-center justify-between'}>
                  <h2 className="font-semibold text-ink flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-forest-700" />
                    {day}
                  </h2>
                  <span className="text-[10px] font-semibold text-mute">
                    {entries.length}
                  </span>
                </div>

                {entries.length === 0 ? (
                  <p className={'text-xs text-mute ' + (layout === 'grid' ? 'py-2 text-center' : 'flex-1')}>
                    No classes
                  </p>
                ) : (
                  <div className={layout === 'grid' ? 'space-y-1.5' : 'flex min-w-0 flex-1 flex-wrap gap-2'}>
                    {entries.map((entry) => (
                      <div
                        key={entry._id}
                        className={'min-w-0 rounded-lg border border-border bg-[var(--background)] p-2.5 ' + (layout === 'grid' ? '' : 'w-full sm:w-auto sm:min-w-56')}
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

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <div className="modal-body">
          <h2 className="modal-title mb-1">Add class time</h2>
          <p className="mb-4 text-xs leading-5 text-mute">Choose one of your existing courses or create an extra course to add to your schedule.</p>
          <TimetableForm
            key={selectedCourseId || 'new-entry'}
            courses={courses}
            initialCourseId={selectedCourseId}
            onSuccess={async (result) => {
              setModalOpen(false);
              await refetch();
              if (result?.refreshCourses) await refetchCourses();
            }}
          />
        </div>
      </Modal>
    </div>
  );
}
