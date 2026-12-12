import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, CheckCircle2, Circle, LoaderCircle, Plus, Save, Trash2 } from 'lucide-react';
import { useCourses } from '../hooks/useCourses';
import { syllabusAPI } from '../api/syllabus';
import { useToast } from '../components/ui/Toast';
import { Button, EmptyState, Spinner } from '../components/ui';

export default function Syllabus() {
  const { data: courses = [], loading: coursesLoading } = useCourses();
  const { addToast } = useToast();
  const [courseId, setCourseId] = useState('');
  const [topics, setTopics] = useState([]);
  const [topicTitle, setTopicTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!courseId && courses.length) setCourseId(courses[0]._id);
  }, [courses, courseId]);

  useEffect(() => {
    if (!courseId) {
      setTopics([]);
      setDirty(false);
      return undefined;
    }
    let active = true;
    setLoading(true);
    setError('');
    setDirty(false);
    syllabusAPI.getByCourse(courseId)
      .then(({ data }) => { if (active) setTopics(Array.isArray(data.topics) ? data.topics : []); })
      .catch((err) => { if (active) setError(err.response?.data?.message || 'Could not load this course syllabus.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [courseId]);

  const completed = useMemo(() => topics.filter((topic) => topic.isCompleted).length, [topics]);
  const selectedCourse = courses.find((course) => course._id === courseId);

  const addTopic = (event) => {
    event.preventDefault();
    const title = topicTitle.trim();
    if (!title) return;
    if (title.length > 200) {
      addToast('Topic titles must be 200 characters or fewer.', 'error');
      return;
    }
    setTopics((current) => [...current, { title, isCompleted: false }]);
    setTopicTitle('');
    setDirty(true);
  };

  const saveTopics = async () => {
    setSaving(true);
    try {
      const { data } = await syllabusAPI.upsert(courseId, { topics });
      setTopics(Array.isArray(data.topics) ? data.topics : topics);
      setDirty(false);
      addToast('Syllabus saved.', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not save this syllabus.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (coursesLoading) return <div className="page-container flex justify-center py-20"><Spinner size="w-8 h-8" /></div>;

  return (
    <div className="page-container max-w-5xl">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between mb-8">
        <div>
          <p className="text-sm font-medium text-forest-700 mb-2">LEARNING PROGRESS</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink">Course syllabus</h1>
          <p className="text-sm text-mute mt-2">Organize topics and mark what you have covered.</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="sr-only" htmlFor="syllabus-course">Course</label>
          <select id="syllabus-course" value={courseId} onChange={(event) => setCourseId(event.target.value)} className="input-field !py-2.5 min-w-52" disabled={!courses.length}>
            {courses.map((course) => <option key={course._id} value={course._id}>{course.title}</option>)}
          </select>
          <Button onClick={saveTopics} disabled={!courseId || !dirty || saving || loading}>
            {saving ? <LoaderCircle className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Save changes
          </Button>
        </div>
      </header>

      {!courses.length ? (
        <EmptyState title="Add a course first" subtitle="Your syllabus topics are organized by course." icon={<BookOpen className="w-10 h-10 text-forest-700" />} />
      ) : loading ? (
        <div className="flex justify-center py-20"><Spinner size="w-8 h-8" /></div>
      ) : error ? (
        <div className="rounded-2xl border border-error-light bg-error-light/30 p-5 text-sm text-error-text">{error}</div>
      ) : (
        <>
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6" aria-label="Syllabus summary">
            <div className="rounded-2xl border border-border bg-white p-5"><p className="text-xs text-mute">Course</p><p className="font-medium text-ink mt-1 truncate">{selectedCourse?.title}</p></div>
            <div className="rounded-2xl border border-border bg-white p-5"><p className="text-xs text-mute">Topics</p><p className="text-2xl font-semibold text-ink mt-1">{topics.length}</p></div>
            <div className="rounded-2xl border border-border bg-white p-5"><p className="text-xs text-mute">Completed</p><p className="text-2xl font-semibold text-ink mt-1">{completed}<span className="text-sm font-normal text-mute"> / {topics.length}</span></p></div>
          </section>

          <section className="rounded-2xl border border-border bg-white overflow-hidden">
            <div className="px-5 sm:px-6 py-5 border-b border-border">
              <h2 className="text-lg font-semibold text-ink">Topics</h2>
              <p className="text-sm text-mute mt-1">Changes are saved to your account when you select Save changes.</p>
            </div>
            {topics.length ? (
              <ul className="divide-y divide-border">
                {topics.map((topic, index) => (
                  <li key={topic._id || `${topic.title}-${index}`} className="flex items-center gap-3 px-5 sm:px-6 py-4">
                    <button type="button" aria-label={topic.isCompleted ? `Mark ${topic.title} incomplete` : `Mark ${topic.title} complete`} onClick={() => { setTopics((current) => current.map((item, i) => i === index ? { ...item, isCompleted: !item.isCompleted } : item)); setDirty(true); }} className={`shrink-0 rounded-full ${topic.isCompleted ? 'text-success-dark' : 'text-mute hover:text-forest-700'}`}>
                      {topic.isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                    </button>
                    <span className={`flex-1 text-sm ${topic.isCompleted ? 'text-mute line-through' : 'text-ink'}`}>{topic.title}</span>
                    {topic.isCompleted && <span className="hidden sm:inline-flex items-center gap-1 text-xs text-success-text"><Check className="w-3.5 h-3.5" /> Done</span>}
                    <button type="button" aria-label={`Remove ${topic.title}`} onClick={() => { setTopics((current) => current.filter((_, i) => i !== index)); setDirty(true); }} className="p-2 rounded-lg text-mute hover:bg-error-light hover:text-error-dark"><Trash2 className="w-4 h-4" /></button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-6 py-10 text-center"><BookOpen className="w-8 h-8 text-mute mx-auto mb-3" /><p className="text-sm font-medium text-ink">No topics added yet</p><p className="text-sm text-mute mt-1">Add the first topic for {selectedCourse?.title} below.</p></div>
            )}
            <form onSubmit={addTopic} className="p-4 sm:p-5 border-t border-border flex flex-col sm:flex-row gap-3">
              <label className="sr-only" htmlFor="new-topic">New topic</label>
              <input id="new-topic" value={topicTitle} onChange={(event) => setTopicTitle(event.target.value)} maxLength={200} placeholder="Add a syllabus topic" className="input-field !py-2.5 flex-1" />
              <Button type="submit" variant="secondary" disabled={!topicTitle.trim()}><Plus className="w-4 h-4 mr-2" />Add topic</Button>
            </form>
          </section>
        </>
      )}
    </div>
  );
}
