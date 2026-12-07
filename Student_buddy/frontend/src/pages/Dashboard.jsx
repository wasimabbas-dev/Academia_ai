import { useDashboard } from '../hooks/useDashboard';
import { useCourses } from '../hooks/useCourses';
import { EmptyState, Spinner, Badge, ProgressBar } from '../components/ui';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, Calendar, Clock, ArrowRight, FileText, GraduationCap } from 'lucide-react';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Dashboard() {
  const { data: statsData, loading, error } = useDashboard();
  const { data: courses, loading: coursesLoading } = useCourses();

  if (loading || coursesLoading) {
    return (
      <div className="page-container flex justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <Spinner size="w-8 h-8" />
          <p className="text-body-sm text-mute">Preparing your dashboard&hellip;</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container text-center py-20">
        <div className="inline-flex items-center gap-2 p-3 rounded-xl bg-error-light border border-error-light/50 text-error-text text-sm">
          <span className="w-5 h-5 text-error-dark">!</span>
          {error}
        </div>
      </div>
    );
  }

  const stats = statsData || {
    totalCourses: 0,
    totalTasks: 0,
    totalQuizzes: 0,
    completedQuizzes: 0,
    averageScore: 0,
  };
  const courseList = courses || [];
  const now = new Date();
  const todayStr = `${DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`;

  const upcoming = [
    { title: 'Introduction to Psychology', due: 'Tomorrow', type: 'Assignment', course: 'PSY 101', pct: 65 },
    { title: 'Midterm Examination', due: 'Oct 14', type: 'Exam', course: 'CS 301', pct: 30 },
    { title: 'Data Structures Problem Set', due: 'Oct 16', type: 'Assignment', course: 'CS 301', pct: 80 },
  ];

  return (
    <div className="page-container">
      <header className="page-header mb-10">
        <div>
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-1">
            Good morning, Student
          </p>
          <h1 className="font-serif text-3xl text-ink tracking-tight">Academic Overview</h1>
          <p className="text-body-sm text-mute mt-2">{todayStr}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/courses" className="btn-ghost px-4 py-2 text-sm">
            View all courses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">Total Courses</p>
              <p className="font-serif text-2xl font-bold text-ink">{stats.totalCourses}</p>
            </div>
            <BookOpen className="w-6 h-6 text-forest-500" />
          </div>
          <p className="text-body-xs text-mute">Active this term</p>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">Pending Tasks</p>
              <p className="font-serif text-2xl font-bold text-ink">{stats.totalTasks}</p>
            </div>
            <CheckCircle2 className="w-6 h-6 text-terra-500" />
          </div>
          <p className="text-body-xs text-mute">Assignments &amp; exams</p>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">Quizzes Taken</p>
              <p className="font-serif text-2xl font-bold text-ink">{stats.completedQuizzes}</p>
            </div>
            <GraduationCap className="w-6 h-6 text-mute" />
          </div>
          <div className="mt-3">
            <div className="flex justify-between text-[10px] font-semibold text-mute mb-1">
              <span>Average score</span>
              <span>{stats.averageScore}%</span>
            </div>
            <ProgressBar percentage={stats.averageScore || 0} className="progress-bar-success" />
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">Study streak</p>
              <p className="font-serif text-2xl font-bold text-ink">5 days</p>
            </div>
            <Calendar className="w-6 h-6 text-mute" />
          </div>
          <p className="text-body-xs text-mute">Keep the momentum going</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="lg:col-span-8">
          <div className="section-header mb-5">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-terra-500" />
              <span className="font-serif font-bold text-lg text-ink">Today's Schedule</span>
            </div>
            <p className="text-body-sm text-mute">Classes and sessions for {todayStr.split(', ').slice(1).join(' ')}</p>
          </div>
          <div className="rounded-2xl border border-border bg-white  overflow-hidden">
            <table className="table w-full">
              <thead>
                <tr>
                  <th className="w-20">Time</th>
                  <th>Course</th>
                  <th className="text-right">Location</th>
                  <th className="w-24">Type</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { time: '09:00 AM', course: 'Introduction to Psychology', loc: 'Hall A', type: 'Lecture' },
                  { time: '11:00 AM', course: 'Data Structures', loc: 'Lab 3', type: 'Practical' },
                  { time: '02:00 PM', course: 'English Literature', loc: 'Room 204', type: 'Seminar' },
                ].map((s, i) => (
                  <tr key={i}>
                    <td className="font-medium text-ink">{s.time}</td>
                    <td className="text-ink">{s.course}</td>
                    <td className="text-right text-mute">{s.loc}</td>
                    <td><Badge variant="default">{s.type}</Badge></td>
                  </tr>
                ))}
                <tr>
                  <td colSpan="4" className="text-center py-8 text-mute">
                    No more classes scheduled for today.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-border bg-white  overflow-hidden">
            <div className="p-5 border-b border-border">
              <div className="flex items-center gap-2 mb-1">
                <FileText className="w-5 h-5 text-terra-500" />
                <span className="font-serif font-bold text-lg text-ink">Upcoming Deadlines</span>
              </div>
              <p className="text-[11px] text-mute">Next 7 days</p>
            </div>
            <div className="divide-y divide-border">
              {upcoming.map((item, i) => (
                <div key={i} className="p-5 last:border-0">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="text-sm font-medium text-ink">{item.title}</h3>
                    <Badge variant="terra" className="text-[10px]">{item.due}</Badge>
                  </div>
                  <p className="text-[11px] text-mute mb-2">{item.type} &bull; {item.course}</p>
                  <ProgressBar percentage={item.pct} />
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="section-header mb-4">
              <span className="font-serif font-bold text-lg text-ink">Your Courses</span>
            </div>
            {courseList.length === 0 ? (
              <EmptyState
                title="No courses yet"
                subtitle="Add your first course to begin tracking progress."
                action={{ label: 'Add course' }}
                icon={<BookOpen className="w-10 h-10 text-terra-500" />}
              />
            ) : (
              <div className="space-y-3">
                {courseList.slice(0, 4).map((c) => (
                  <Link
                    key={c._id}
                    to={`/courses/${c._id}`}
                    className="flex items-center gap-3 p-3 rounded-xl border border-border bg-white hover:bg-forest-50 hover:border-terra-100 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-lg bg-forest-50 flex items-center justify-center text-forest-700 font-semibold text-sm">
                      {c.code ? c.code.charAt(0) : 'C'}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-ink">{c.title}</p>
                      <p className="text-[11px] text-mute">{c.code} &bull; {c.materialCount || 0} materials</p>
                    </div>
                    <ArrowRight className="w-3 h-3 text-mute" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link to="/ask" className="btn-terra px-4 py-3 rounded-xl text-center text-sm font-medium">
              Ask AI
            </Link>
            <Link to="/quizzes" className="btn-ghost px-4 py-3 rounded-xl text-center text-sm font-medium">
              Quizzes
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

