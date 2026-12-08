import { useDashboard } from '../hooks/useDashboard';
import { useCourses } from '../hooks/useCourses';
import { useAuth } from '../hooks/useAuth';
import { EmptyState, Spinner, Badge, ProgressBar } from '../components/ui';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowRight,
  FileText,
  GraduationCap,
  Sparkles,
  Flame,
  ChevronRight,
} from 'lucide-react';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Dashboard() {
  const { data: statsData, loading, error } = useDashboard();
  const { data: courses, loading: coursesLoading } = useCourses();
  const { user } = useAuth();
  const navigate = useNavigate();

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
  const todayDateOnly = todayStr.split(', ').slice(1).join(' ');

  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const displayName = user?.name?.split(' ')[0] || 'Student';

  // NOTE: The `upcoming` list and the today-schedule rows below are preserved
  // verbatim from the existing file. They are pre-existing placeholder content
  // in the current codebase and are outside the scope of this visual redesign.
  const upcoming = [
    { title: 'Introduction to Psychology', due: 'Tomorrow', type: 'Assignment', course: 'PSY 101', pct: 65 },
    { title: 'Midterm Examination', due: 'Oct 14', type: 'Exam', course: 'CS 301', pct: 30 },
    { title: 'Data Structures Problem Set', due: 'Oct 16', type: 'Assignment', course: 'CS 301', pct: 80 },
  ];

  return (
    <div className="page-container">
      {/* ================= HEADER ================= */}
      <header className="page-header mb-8">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-forest-700 uppercase tracking-[0.14em] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            {greeting}, {displayName}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink tracking-tight leading-tight">
            Academic Overview
          </h1>
          <p className="text-body-sm text-mute mt-2">{todayStr}</p>
        </div>
        <Link
          to="/courses"
          className="btn-secondary gap-2 text-sm self-start sm:self-auto"
        >
          View all courses
          <ArrowRight className="w-4 h-4" />
        </Link>
      </header>

      {/* ================= STAT CARDS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {/* Courses */}
        <div className="card">
          <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-700 flex items-center justify-center mb-4">
            <BookOpen className="w-5 h-5" />
          </div>
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
            Total Courses
          </p>
          <p className="font-serif text-2xl font-bold text-ink mt-1">
            {stats.totalCourses}
          </p>
          <p className="text-body-xs text-mute mt-1">Active this term</p>
        </div>

        {/* Tasks */}
        <div className="card">
          <div className="w-10 h-10 rounded-xl bg-terra-100 text-terra-700 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
            Pending Tasks
          </p>
          <p className="font-serif text-2xl font-bold text-ink mt-1">
            {stats.totalTasks}
          </p>
          <p className="text-body-xs text-mute mt-1">Assignments &amp; exams</p>
        </div>

        {/* Quizzes */}
        <div className="card">
          <div className="w-10 h-10 rounded-xl bg-sage-200 text-sage-500 flex items-center justify-center mb-4">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
              Quizzes Taken
            </p>
          </div>
          <p className="font-serif text-2xl font-bold text-ink mt-1">
            {stats.completedQuizzes}
          </p>
          <div className="mt-3">
            <div className="flex justify-between text-[10px] font-semibold text-mute mb-1.5">
              <span>Average score</span>
              <span className="text-ink">{stats.averageScore}%</span>
            </div>
            <ProgressBar
              percentage={stats.averageScore || 0}
              variant="success"
            />
          </div>
        </div>

        {/* Streak */}
        <div className="card">
          <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-300 flex items-center justify-center mb-4">
            <Flame className="w-5 h-5" />
          </div>
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider">
            Study Streak
          </p>
          <p className="font-serif text-2xl font-bold text-ink mt-1">5 days</p>
          <p className="text-body-xs text-mute mt-1">Keep the momentum going</p>
        </div>
      </div>

      {/* ================= MAIN GRID ================= */}
      <div className="dashboard-grid">
        {/* Schedule */}
        <div className="lg:col-span-8">
          <div className="flex items-center justify-between mb-4 gap-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-forest-700" />
              <h2 className="font-serif font-bold text-lg text-ink">
                Today&apos;s Schedule
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <p className="text-[11px] text-mute hidden sm:block">{todayDateOnly}</p>
              <Link
                to="/timetable"
                className="inline-flex items-center gap-1 text-xs font-medium text-forest-700 hover:text-forest-800 transition-colors"
              >
                Timetable
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-white overflow-hidden shadow-card">
            <table className="table w-full">
              <thead>
                <tr>
                  <th className="w-24">Time</th>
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
                    <td className="font-medium text-ink whitespace-nowrap">{s.time}</td>
                    <td className="text-ink">{s.course}</td>
                    <td className="text-right text-mute whitespace-nowrap">{s.loc}</td>
                    <td>
                      <Badge variant="default">{s.type}</Badge>
                    </td>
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

        {/* Side column */}
        <div className="lg:col-span-4 space-y-6">
          {/* Deadlines */}
          <div className="rounded-2xl border border-border bg-white overflow-hidden shadow-card">
            <div className="p-5 border-b border-border flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <FileText className="w-4 h-4 text-forest-700" />
                  <h2 className="font-serif font-bold text-lg text-ink">
                    Upcoming Deadlines
                  </h2>
                </div>
                <p className="text-[11px] text-mute">Next 7 days</p>
              </div>
              <Link
                to="/tasks"
                className="inline-flex items-center gap-1 text-xs font-medium text-forest-700 hover:text-forest-800 transition-colors shrink-0"
              >
                All
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="divide-y divide-border">
              {upcoming.map((item, i) => (
                <div key={i} className="p-5">
                  <div className="flex justify-between items-start mb-1 gap-2">
                    <h3 className="text-sm font-medium text-ink leading-snug">
                      {item.title}
                    </h3>
                    <Badge variant="terra" className="!text-[10px] shrink-0">
                      {item.due}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-mute mb-2.5">
                    {item.type} &bull; {item.course}
                  </p>
                  <ProgressBar percentage={item.pct} />
                </div>
              ))}
            </div>
          </div>

          {/* Courses list */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-serif font-bold text-lg text-ink">Your Courses</h2>
              {courseList.length > 0 && (
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-1 text-xs font-medium text-forest-700 hover:text-forest-800 transition-colors"
                >
                  All
                  <ChevronRight className="w-3 h-3" />
                </Link>
              )}
            </div>

            {courseList.length === 0 ? (
              <EmptyState
                title="No courses yet"
                subtitle="Browse the course catalogue to begin tracking progress."
                action={{ label: 'Browse courses', onClick: () => navigate('/courses') }}
                icon={<BookOpen className="w-10 h-10 text-forest-700" />}
              />
            ) : (
              <div className="space-y-2.5">
                {courseList.slice(0, 4).map((c) => (
                  <Link
                    key={c._id}
                    to={`/courses/${c._id}`}
                    className="group flex items-center gap-3 p-3 rounded-xl border border-border bg-white hover:bg-forest-100 hover:border-forest-200 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-lg bg-forest-100 text-forest-700 flex items-center justify-center font-semibold text-sm shrink-0">
                      {c.code ? c.code.charAt(0) : 'C'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-ink truncate">
                        {c.title}
                      </p>
                      <p className="text-[11px] text-mute truncate">
                        {c.code} &bull; {c.materialCount || 0} materials
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-mute group-hover:text-forest-700 transition-colors shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/ask"
              className="btn-primary justify-center px-4 py-3 rounded-xl text-center text-sm font-medium gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Ask AI
            </Link>
            <Link
              to="/quizzes"
              className="btn-secondary justify-center px-4 py-3 rounded-xl text-center text-sm font-medium gap-2"
            >
              <GraduationCap className="w-4 h-4" />
              Quizzes
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}