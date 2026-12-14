import { useEffect, useState } from 'react';
import { useDashboard } from '../../hooks/useDashboard';
import { useCourses } from '../../hooks/useCourses';
import { useTasks } from '../../hooks/useTasks';
import { useTimetable } from '../../hooks/useTimetable';
import { useAuth } from '../../hooks/useAuth';
import { EmptyState, Spinner, ProgressBar } from '../../components/ui';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Award, BookOpen, CalendarDays, Clock3, FileText, GraduationCap, Sparkles, Trophy, UserRound } from 'lucide-react';
import { progressAPI } from '../../api/progress';

const FULL_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function StatCard({ icon: Icon, label, value, detail, tint = 'blue', children }) {
  const tints = {
    blue: 'bg-blue-50 text-blue-700', indigo: 'bg-indigo-50 text-indigo-700',
    cyan: 'bg-cyan-50 text-cyan-700', green: 'bg-emerald-50 text-emerald-700',
  };
  return <div className="min-w-0 rounded-2xl border border-border bg-white p-3 shadow-card sm:p-5">
    <div className="flex items-start justify-between gap-2 sm:gap-3"><div className="min-w-0"><p className="truncate text-[11px] text-mute sm:text-xs">{label}</p><p className="mt-1.5 text-xl font-semibold tracking-tight text-ink sm:mt-2 sm:text-2xl">{value}</p></div><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 sm:rounded-xl ${tints[tint]}`}><Icon className="h-4 w-4 sm:h-5 sm:w-5" /></span></div>
    {children || <p className="mt-2 text-xs text-mute">{detail}</p>}
  </div>;
}

export default function Dashboard() {
  const { data: stats, loading: statsLoading, error } = useDashboard();
  const { data: courses = [], loading: coursesLoading } = useCourses();
  const { data: tasks = [], loading: tasksLoading } = useTasks();
  const { data: timetable = [], loading: timetableLoading } = useTimetable();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState(null);
  useEffect(() => {
    let active = true;
    progressAPI.leaderboard()
      .then(({ data }) => { if (active) setLeaderboard(data); })
      .catch(() => { if (active) setLeaderboard({ error: true }); });
    return () => { active = false; };
  }, []);

  if (statsLoading || coursesLoading || tasksLoading || timetableLoading) return <div className="page-container flex min-h-[50vh] items-center justify-center"><div className="flex flex-col items-center gap-3"><Spinner size="w-8 h-8" /><p className="text-sm text-mute">Loading your workspace…</p></div></div>;
  if (error) return <div className="page-container"><div role="alert" className="rounded-2xl border border-error-light bg-error-light/30 p-5 text-sm text-error-text">{error}</div></div>;

  const now = new Date();
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there';
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening';
  const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const upcoming = tasks.filter((task) => task.status !== 'completed' && task.dueDate)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).slice(0, 5);
  const todaysClasses = timetable.filter((entry) => entry.day === FULL_DAYS[now.getDay()])
    .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)));

  return (
    <div className="page-container max-w-[1440px]">
      <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-mute">{greeting}, {firstName}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Your academic overview</h1>
          <p className="mt-2 text-sm text-mute">{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/ask" className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-800"><Sparkles className="w-4 h-4" />Ask AI</Link>
          <Link to="/materials/upload" className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"><FileText className="w-4 h-4" />Upload material</Link>
        </div>
      </header>

      {leaderboard && <section className="mb-5 overflow-hidden rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50 via-white to-blue-50 p-4 sm:mb-6 sm:p-5" aria-labelledby="class-leaders-title">
        <div className="mb-3 flex items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-2"><Trophy className="h-4 w-4 shrink-0 text-amber-600" /><div className="min-w-0"><h2 id="class-leaders-title" className="text-sm font-semibold text-ink">Top 3 in class</h2><p className="truncate text-[11px] text-mute">{leaderboard.available ? `${leaderboard.cohort} · average quiz score` : 'Ranked from real completed quiz scores'}</p></div></div><Link to={leaderboard.error ? '/leaderboard' : leaderboard.available ? '/leaderboard' : '/settings'} className="shrink-0 text-xs font-medium text-forest-700 hover:underline">{leaderboard.available ? 'View all' : leaderboard.error ? 'Leaderboard' : 'Join cohort'}</Link></div>
        {leaderboard.available && leaderboard.students?.length >= 3 ? <div className="grid grid-cols-3 gap-2 sm:gap-3">{leaderboard.students.slice(0, 3).map((student) => {
          const initials = student.displayName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
          const rankStyle = student.rank === 1 ? 'border-amber-200 bg-amber-100 text-amber-800' : student.rank === 2 ? 'border-slate-200 bg-slate-100 text-slate-700' : 'border-orange-200 bg-orange-100 text-orange-800';
          const rankLabel = student.rank === 1 ? '1st' : student.rank === 2 ? '2nd' : '3rd';
          return <article key={student.rank} className="min-w-0 rounded-2xl border border-white/90 bg-white/90 p-2.5 text-center shadow-sm sm:p-4">
            <div className="relative mx-auto w-fit"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 text-sm font-semibold text-indigo-700 ring-2 ring-white sm:h-14 sm:w-14 sm:text-base">{initials || <UserRound className="h-5 w-5" />}</span><span className={'absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border text-[9px] font-bold ' + rankStyle}>{rankLabel}</span></div>
            <p className="mt-2 truncate text-[11px] font-semibold text-ink sm:text-sm">{student.displayName}</p>
            <p className="mt-0.5 truncate text-[9px] text-mute sm:text-[11px]">{rankLabel} position</p>
            <div className="mt-2 rounded-lg bg-slate-50 px-1.5 py-1.5 sm:px-2"><div className="flex items-center justify-between gap-1"><span className="text-[9px] text-mute sm:text-[10px]">Quiz avg.</span><span className="text-[10px] font-semibold tabular-nums text-forest-700 sm:text-xs">{student.averageScore}%</span></div><div className="mt-1.5 h-1 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500" style={{ width: `${Math.max(0, Math.min(100, student.averageScore))}%` }} /></div></div>
          </article>;
        })}</div> : <p className="rounded-xl border border-white/80 bg-white/75 px-3 py-3 text-xs leading-5 text-mute">{leaderboard.error ? 'Rankings could not be loaded right now.' : leaderboard.message || 'At least three opted-in students from the same university and program need completed quizzes before real class rankings appear.'}</p>}
      </section>}

      <section className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4" aria-label="Academic summary">
        <StatCard icon={BookOpen} label="Courses" value={stats?.totalCourses || 0} detail="In your workspace" />
        <StatCard icon={CalendarDays} label="Open tasks" value={stats?.pendingTasks ?? stats?.totalTasks ?? 0} detail="Assignments, quizzes and exams" tint="indigo" />
        <StatCard icon={GraduationCap} label="Quiz performance" value={`${stats?.averageScore || 0}%`} tint="cyan">
          <div className="mt-3"><div className="mb-1.5 flex justify-between text-[11px] text-mute"><span>{stats?.completedQuizzes || 0} completed</span><span>{stats?.totalQuizzes || 0} total</span></div><ProgressBar percentage={stats?.averageScore || 0} variant="success" /></div>
        </StatCard>
        <StatCard icon={FileText} label="Study materials" value={stats?.totalMaterials || 0} detail="PDFs linked to your courses" tint="green" />
      </section>

      <div className="mt-7 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="overflow-hidden rounded-2xl border border-border bg-white xl:col-span-7">
          <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
            <div><h2 className="text-base font-semibold text-ink">Upcoming tasks</h2><p className="mt-1 text-xs text-mute">Your next due items</p></div>
            <Link to="/tasks" className="inline-flex items-center gap-1 text-sm font-medium text-forest-700 hover:text-forest-800">All tasks<ArrowRight className="w-4 h-4" /></Link>
          </div>
          {upcoming.length ? <ul className="divide-y divide-border">
            {upcoming.map((task) => {
              const due = new Date(task.dueDate);
              const overdue = due < dayStart;
              return <li key={task._id} className="flex items-center gap-4 px-5 py-4 sm:px-6">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${overdue ? 'bg-rose-50 text-rose-700' : 'bg-blue-50 text-blue-700'}`}><Clock3 className="w-4 h-4" /></span>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{task.title}</p><p className="mt-1 truncate text-xs text-mute">{task.course?.title || 'Course'} · {task.type}</p></div>
                <span className={`shrink-0 text-right text-xs ${overdue ? 'font-medium text-rose-700' : 'text-mute'}`}>{overdue ? 'Overdue · ' : ''}{due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
              </li>;
            })}
          </ul> : <div className="px-5 py-10 text-center"><p className="text-sm font-medium text-ink">You’re clear for now</p><p className="mt-1 text-sm text-mute">New assignments and deadlines will show up here.</p><button type="button" onClick={() => navigate('/tasks')} className="mt-4 text-sm font-medium text-forest-700 hover:underline">Add a task</button></div>}
        </section>

        <section className="overflow-hidden rounded-2xl border border-border bg-white xl:col-span-5">
          <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
            <div><h2 className="text-base font-semibold text-ink">Today’s timetable</h2><p className="mt-1 text-xs text-mute">{FULL_DAYS[now.getDay()]}</p></div>
            <Link to="/timetable" className="inline-flex items-center gap-1 text-sm font-medium text-forest-700 hover:text-forest-800">Timetable<ArrowRight className="w-4 h-4" /></Link>
          </div>
          {todaysClasses.length ? <ul className="divide-y divide-border">
            {todaysClasses.map((entry) => <li key={entry._id} className="flex items-center gap-4 px-5 py-4 sm:px-6"><div className="w-12 shrink-0 text-xs font-medium tabular-nums text-slate-500">{entry.startTime}</div><span className="h-9 w-1 rounded-full bg-blue-500" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{entry.course?.title || 'Course'}</p><p className="mt-1 text-xs text-mute">Until {entry.endTime}{entry.room ? ` · ${entry.room}` : ''}</p></div></li>)}
          </ul> : <div className="px-5 py-10 text-center"><CalendarDays className="mx-auto h-7 w-7 text-slate-300" /><p className="mt-3 text-sm font-medium text-ink">No classes scheduled today</p><p className="mt-1 text-sm text-mute">Your timetable entries appear here.</p></div>}
        </section>

        <section className="rounded-2xl border border-border bg-white xl:col-span-8">
          <div className="flex items-center justify-between px-5 py-4 sm:px-6"><div><h2 className="text-base font-semibold text-ink">Your courses</h2><p className="mt-1 text-xs text-mute">A quick view of your course materials</p></div><Link to="/courses" className="inline-flex items-center gap-1 text-sm font-medium text-forest-700">All courses<ArrowRight className="w-4 h-4" /></Link></div>
          {courses.length ? <div className="grid grid-cols-1 gap-3 border-t border-border p-4 sm:grid-cols-2 sm:p-5">
            {courses.slice(0, 4).map((course) => <Link key={course._id} to={`/courses/${course._id}`} className="flex items-center gap-3 rounded-xl border border-border p-4 transition hover:border-forest-200 hover:bg-forest-50/50"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-700">{course.code?.slice(0, 2) || 'C'}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink">{course.title}</span><span className="mt-1 block truncate text-xs text-mute">{course.code || 'Course'} · {course.materialCount || 0} materials</span></span><ArrowRight className="h-4 w-4 shrink-0 text-slate-400" /></Link>)}
          </div> : <div className="border-t border-border p-5"><EmptyState title="Start with a course" subtitle="Add your courses to connect materials, quizzes and tasks." action={{ label: 'Add a course', onClick: () => navigate('/courses') }} icon={<BookOpen className="w-10 h-10 text-forest-700" />} /></div>}
        </section>

        <section className="rounded-2xl bg-gradient-to-br from-indigo-700 to-blue-700 p-6 text-white xl:col-span-4">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-blue-100">Need a hand?</p>
          <h2 className="mt-2 text-xl font-semibold">Study with your own materials</h2>
          <p className="mt-2 text-sm leading-6 text-blue-100">Ask a course question with page-linked sources, or get a general explanation.</p>
          <Link to="/ask" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-50">Open Ask AI<Sparkles className="w-4 h-4" /></Link>
        </section>
      </div>
    </div>
  );
}
