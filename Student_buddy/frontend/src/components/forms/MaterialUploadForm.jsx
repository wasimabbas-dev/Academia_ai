import { useState } from 'react';
import { materialAPI } from '../../api/materials';
import { useToast } from '../ui/Toast';
import { Button } from '../ui/Button';
import { Spinner } from '../ui/Spinner';
import { useCourses } from '../../hooks/useCourses';
import { BookOpen, FileText } from 'lucide-react';

export default function MaterialUploadForm({ onSuccess }) {
  const { addToast } = useToast();
  const { data: courses, loading: coursesLoading } = useCourses();
  const [submitting, setSubmitting] = useState(false);
  const [file, setFile] = useState(null);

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
      addToast('Please select a PDF file', 'error');
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    formData.append('course', e.target.elements.course.value);

    setSubmitting(true);
    try {
      await materialAPI.upload(formData);
      addToast('PDF uploaded and processed successfully', 'success');
      onSuccess();
    } catch (err) {
      addToast(err.response?.data?.message || 'Upload failed', 'error');
    } finally {
      setSubmitting(false);
    }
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
          className="input-field"
          required
        >
          <option value="">Select a course</option>
          {courses.map((c) => (
            <option key={c._id} value={c._id}>
              {c.title || c.code || 'Course'}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="field-label" htmlFor="material-file">
          PDF File
        </label>
        <input
          id="material-file"
          type="file"
          accept=".pdf"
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
            Only PDF files are supported.
          </p>
        )}
      </div>

      <div className="pt-2">
        <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <Spinner size="w-4 h-4" />
              Processing…
            </span>
          ) : (
            'Upload & Process PDF'
          )}
        </Button>
      </div>
    </form>
  );
}