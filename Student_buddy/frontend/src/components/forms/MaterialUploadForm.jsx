import { useState } from 'react';
import { materialAPI } from '../../api/materials';
import { useToast } from '../ui/Toast';
import { Button } from '../ui/Button';
import { Spinner } from '../ui/Spinner';
import { useCourses } from '../../hooks/useCourses';
import { BookOpen, FileText } from 'lucide-react';
import { courseAPI } from '../../api/courses';

export default function MaterialUploadForm({ onSuccess }) {
  const { addToast } = useToast();
  const { data: courses, loading: coursesLoading } = useCourses();
  const [submitting, setSubmitting] = useState(false);
  const [file, setFile] = useState(null);
  const [scanAll, setScanAll] = useState(false);
  const [courseChoice, setCourseChoice] = useState('');
  const [extraCourses, setExtraCourses] = useState([]);
  const [newCourse, setNewCourse] = useState({ title: '', code: '', instructor: '' });
  const [creatingCourse, setCreatingCourse] = useState(false);

  if (coursesLoading) {
    return (
      <div className="text-center py-10 flex flex-col items-center gap-3">
        <Spinner size="w-6 h-6" />
        <p className="text-sm text-mute">Loading courses…</p>
      </div>
    );
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      addToast('Please select a document or image.', 'error');
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    formData.append('scanAll', String(scanAll));
    if (!courseChoice || courseChoice === '__other__') {
      addToast('Select an existing course or create the new course first.', 'error');
      return;
    }
    formData.append('course', courseChoice);

    setSubmitting(true);
    try {
      await materialAPI.upload(formData);
      addToast('Material uploaded and processed successfully', 'success');
      onSuccess();
    } catch (err) {
      addToast(err.response?.data?.message || 'Upload failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const createManualCourse = async () => {
    const title = newCourse.title.trim();
    if (title.length < 2 || title.length > 120) { addToast('Enter a course name between 2 and 120 characters.', 'error'); return; }
    setCreatingCourse(true);
    try {
      const { data } = await courseAPI.create({ ...newCourse, title });
      setExtraCourses((items) => [...items, data]);
      setCourseChoice(data._id);
      setNewCourse({ title: '', code: '', instructor: '' });
      addToast('Course created. You can now upload its material.', 'success');
    } catch (err) { addToast(err.response?.data?.message || 'Could not create this course.', 'error'); }
    finally { setCreatingCourse(false); }
  };

  if (!courses || courses.length === 0) {
    return (
      <div className="text-center py-10">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-forest-50 flex items-center justify-center text-forest-700 mb-4">
          <BookOpen className="w-7 h-7" />
        </div>
        <p className="text-body-sm text-mute max-w-sm mx-auto">
          Please create a course before uploading materials.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label className="field-label" htmlFor="material-course">
          Course
        </label>
        <select
          id="material-course"
          name="course"
          value={courseChoice}
          onChange={(event) => setCourseChoice(event.target.value)}
          className="input-field"
          required
        >
          <option value="">Select a course</option>
          {[...(courses || []), ...extraCourses].map((c) => (
            <option key={c._id} value={c._id}>
              {c.title || c.code || 'Course'}
            </option>
          ))}
          <option value="__other__">Other · create a course</option>
        </select>
      </div>

      {courseChoice === '__other__' && <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4"><h3 className="text-sm font-semibold text-ink">Add a course</h3><p className="mt-1 text-xs leading-5 text-mute">The material must belong to a saved course so it appears in your courses and Ask AI.</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><div className="sm:col-span-2"><label className="field-label" htmlFor="material-new-course-title">Course name</label><input id="material-new-course-title" value={newCourse.title} onChange={(event) => setNewCourse((current) => ({ ...current, title: event.target.value }))} maxLength={120} required className="input-field" placeholder="e.g. Computer Architecture" /></div><div><label className="field-label" htmlFor="material-new-course-code">Course code (optional)</label><input id="material-new-course-code" value={newCourse.code} onChange={(event) => setNewCourse((current) => ({ ...current, code: event.target.value }))} maxLength={40} className="input-field" placeholder="e.g. CS-301" /></div><div><label className="field-label" htmlFor="material-new-course-instructor">Instructor (optional)</label><input id="material-new-course-instructor" value={newCourse.instructor} onChange={(event) => setNewCourse((current) => ({ ...current, instructor: event.target.value }))} maxLength={120} className="input-field" placeholder="Instructor name" /></div></div><Button type="button" className="mt-3 w-full sm:w-auto" disabled={creatingCourse || !newCourse.title.trim()} onClick={createManualCourse}>{creatingCourse ? 'Creating course…' : 'Create course'}</Button></div>}

      <div>
        <label className="field-label" htmlFor="material-file">
          Document or image
        </label>
        <input
          id="material-file"
          type="file"
          accept=".pdf,.docx,.png,.jpg,.jpeg,.webp"
          onChange={(e) => setFile(e.target.files[0])}
          required
          className="block w-full text-sm text-mute cursor-pointer file:mr-4 file:py-2.5 file:px-5 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-forest-700 file:text-white hover:file:bg-forest-800 file:cursor-pointer border border-border rounded-xl bg-white p-2 focus:outline-none focus:ring-2 focus:ring-terra-400 focus:border-terra-400 transition-colors"
        />
        {file ? (
          <p className="mt-2 text-[11px] text-mute flex items-center gap-1.5">
            <FileText className="w-3 h-3 shrink-0" />
            <span className="truncate">{file.name}</span>
            <span className="shrink-0">
              ({Math.max(1, Math.round(file.size / 1024))} KB)
            </span>
          </p>
        ) : (
          <p className="mt-2 text-[11px] text-mute">
            PDF, DOCX, PNG, JPEG or WebP, up to 5 MB. Image scanning supports English.
          </p>
        )}
      </div>

      <label className="flex items-start gap-2 text-sm text-mute">
        <input type="checkbox" name="scanAll" checked={scanAll} onChange={event => setScanAll(event.target.checked)} className="mt-1" />
        <span>Scan every PDF page for text in images. Blank text pages are scanned automatically. Up to 20 pages per scan.</span>
      </label>

      <div className="pt-2">
        <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <Spinner size="w-4 h-4" />
              Processing…
            </span>
          ) : (
            'Upload & Process Material'
          )}
        </Button>
      </div>
    </form>
  );
}
