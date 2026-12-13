import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { timetableSchema } from '../../lib/validators';
import { timetableAPI } from '../../api/timetable';
import { courseAPI } from '../../api/courses';
import { useToast } from '../ui/Toast';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { Spinner } from '../ui/Spinner';

export default function TimetableForm({ courses = [], initialCourseId = '', onSuccess }) {
  const { addToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [extraTitle, setExtraTitle] = useState('');
  const [extraCode, setExtraCode] = useState('');
  const [extraInstructor, setExtraInstructor] = useState('');
  const [extraError, setExtraError] = useState('');

  const days = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(timetableSchema),
    defaultValues: {
      course: initialCourseId || (courses.length ? '' : '__extra__'),
      day: 'Monday',
      startTime: '09:00',
      endTime: '10:30',
      room: '',
    },
  });
  const selectedCourse = watch('course');

  const onSubmit = async (data) => {
    setSubmitting(true);
    setExtraError('');
    let createdExtraCourse = false;
    try {
      let courseId = data.course;
      if (courseId === '__extra__') {
        if (!extraTitle.trim() || extraTitle.trim().length > 120) {
          setExtraError('Enter an extra course name (up to 120 characters).');
          setSubmitting(false);
          return;
        }
        if (extraCode.length > 40 || extraInstructor.length > 120) {
          setExtraError('Course code must be 40 characters or fewer and instructor 120 characters or fewer.');
          setSubmitting(false);
          return;
        }
        const duplicate = courses.some((course) => course.title.trim().toLowerCase() === extraTitle.trim().toLowerCase() || (extraCode.trim() && course.code?.trim().toLowerCase() === extraCode.trim().toLowerCase()));
        if (duplicate) {
          setExtraError('This course is already in your list. Select it from the course menu instead.');
          setSubmitting(false);
          return;
        }
        const created = await courseAPI.create({ title: extraTitle.trim(), code: extraCode.trim(), instructor: extraInstructor.trim() });
        courseId = created.data._id;
        createdExtraCourse = true;
      }
      await timetableAPI.create({ ...data, course: courseId });
      addToast(createdExtraCourse ? 'Extra course added and scheduled.' : 'Timetable entry created.', 'success');
      onSuccess();
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create timetable entry.';
      if (createdExtraCourse) {
        addToast(`Course was saved, but its class time was not scheduled: ${message}`, 'error');
        onSuccess({ refreshCourses: true });
      } else addToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-1">
      <Select
        label="Course"
        options={[
          ...courses.map((c) => ({ value: c._id, label: c.code ? `${c.code} · ${c.title}` : c.title || 'Course' })),
          { value: '__extra__', label: '＋ Add an extra course' },
        ]}
        {...register('course')}
        error={errors.course?.message}
      />
      {selectedCourse === '__extra__' && <div className="mb-4 rounded-xl border border-forest-100 bg-forest-50/60 p-3 sm:p-4">
        <p className="mb-3 text-xs font-medium text-ink">Extra course details</p>
        <Input label="Course name" value={extraTitle} onChange={(event) => setExtraTitle(event.target.value)} maxLength={120} required placeholder="e.g. Research seminar" />
        <div className="grid gap-x-3 sm:grid-cols-2"><Input label="Course code (optional)" value={extraCode} onChange={(event) => setExtraCode(event.target.value)} maxLength={40} placeholder="e.g. RES-402" /><Input label="Instructor (optional)" value={extraInstructor} onChange={(event) => setExtraInstructor(event.target.value)} maxLength={120} placeholder="Instructor name" /></div>
        <p className="text-[11px] leading-5 text-mute">This will also save the course in your Courses list.</p>
        {extraError && <p role="alert" className="mt-2 text-xs text-error-text">{extraError}</p>}
      </div>}
      <Select
        label="Day"
        options={days.map((d) => ({ value: d, label: d }))}
        {...register('day')}
        error={errors.day?.message}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
        <Input
          label="Start Time"
          type="time"
          {...register('startTime')}
          error={errors.startTime?.message}
        />
        <Input
          label="End Time"
          type="time"
          {...register('endTime')}
          error={errors.endTime?.message}
        />
      </div>
      <Input
        label="Room (optional)"
        placeholder="e.g. Room 101"
        {...register('room')}
        error={errors.room?.message}
      />
      <div className="pt-2">
        <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <Spinner size="w-4 h-4" />
              Creating…
            </span>
          ) : (
            'Add to timetable'
          )}
        </Button>
      </div>
    </form>
  );
}
