import { useState } from 'react';
import { BarChart3, Activity, Target, Clock } from 'lucide-react';
import { Card, Button, Badge, ProgressBar } from '../components/ui';

const COURSE_STATS = [
  { course: 'Data Structures', progress: 78, quizzes: 4, avgScore: 82, color: 'forest' },
  { course: 'Biology 101', progress: 65, quizzes: 3, avgScore: 74, color: 'terra' },
  { course: 'Psychology', progress: 45, quizzes: 2, avgScore: 68, color: 'gold' },
  { course: 'CS 301', progress: 30, quizzes: 1, avgScore: 61, color: 'forest' },
];

const WEEKLY_ACTIVITY = [
  { day: 'Mon', hours: 2.5 },
  { day: 'Tue', hours: 1.5 },
  { day: 'Wed', hours: 3.0 },
  { day: 'Thu', hours: 2.0 },
  { day: 'Fri', hours: 1.0 },
  { day: 'Sat', hours: 2.5 },
  { day: 'Sun', hours: 0.5 },
];

const avatarBgClass = (color) => {
  if (color === 'forest') return 'bg-forest-700';
  if (color === 'terra') return 'bg-terra-500';
  return 'bg-sage-500'; // 'gold' → cyan accent
};

const masteryBarClass = (confidence) => {
  if (confidence < 50) return 'bg-error-dark';
  if (confidence < 70) return 'bg-terra-500';
  return 'bg-success-dark';
};

export default function Progress() {
  const [period, setPeriod] = useState('week');
  const overallProgress = Math.round(
    COURSE_STATS.reduce((sum, c) => sum + c.progress, 0) / COURSE_STATS.length
  );

  return (
    <div className="page-container max-w-6xl">
      <div className="page-header mb-8">
        <div>
          <h1 className="page-title">Progress &amp; Analytics</h1>
          <p className="page-description">
            Track your learning performance across courses.
          </p>
        </div>
        <div className="inline-flex p-1 gap-1 rounded-xl bg-white border border-border shadow-sm">
          {['week', 'month', 'term'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                period === p
                  ? 'bg-forest-700 text-white shadow-sm'
                  : 'text-mute hover:text-ink hover:bg-forest-50'
              }`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Stat cards */}
      <div className="stats-grid mb-8">
        <div className="card p-5">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">
            Overall Progress
          </p>
          <p className="font-serif text-3xl font-bold text-ink">
            {overallProgress}%
          </p>
          <div className="mt-3">
            <ProgressBar percentage={overallProgress} />
          </div>
        </div>
        <div className="card p-5">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">
            Courses
          </p>
          <p className="font-serif text-2xl font-bold text-ink">
            {COURSE_STATS.length}
          </p>
          <p className="text-[10px] text-mute mt-1">Enrolled this term</p>
        </div>
        <div className="card p-5">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">
            Quizzes Taken
          </p>
          <p className="font-serif text-2xl font-bold text-ink">
            {COURSE_STATS.reduce((sum, c) => sum + c.quizzes, 0)}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">
            Avg. Score
          </p>
          <p className="font-serif text-2xl font-bold text-ink">
            {Math.round(
              COURSE_STATS.reduce((sum, c) => sum + c.avgScore, 0) /
                COURSE_STATS.length
            )}
            %
          </p>
        </div>
      </div>

      {/* Course performance + weekly chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
        <div className="card lg:col-span-2 p-6">
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 className="w-4 h-4 text-forest-700" />
            <h2 className="font-serif font-bold text-base text-ink">
              Course-wise Performance
            </h2>
          </div>
          <div className="space-y-4">
            {COURSE_STATS.map((course) => (
              <div
                key={course.course}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0 ${avatarBgClass(
                      course.color
                    )}`}
                  >
                    {course.course.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-medium text-ink truncate">
                      {course.course}
                    </h4>
                    <p className="text-[10px] text-mute">
                      {course.quizzes} quizzes taken
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-ink">{course.progress}%</p>
                  <p className="text-[10px] text-mute">
                    Avg: {course.avgScore}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 mb-5">
            <Activity className="w-4 h-4 text-forest-700" />
            <h2 className="font-serif font-bold text-base text-ink">
              Weekly Activity
            </h2>
          </div>
          <div className="h-48 flex items-end gap-2">
            {WEEKLY_ACTIVITY.map((d) => (
              <div key={d.day} className="flex flex-col items-center gap-1 flex-1">
                <div
                  className="w-full max-w-[28px] rounded-t-lg bg-terra-500 transition-all duration-500 hover:opacity-80"
                  style={{ height: (d.hours / 3) * 100 + '%' }}
                  title={`${d.hours} hours`}
                />
                <span className="text-[10px] text-mute">{d.day}</span>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <p className="text-[10px] text-mute">Hours studied per day</p>
            <div className="flex justify-between text-[10px] text-mute mt-1">
              <span>Mon</span>
              <span>Sun</span>
            </div>
          </div>
        </div>
      </div>

      {/* Topic mastery */}
      <div className="card !p-0 overflow-hidden">
        <div className="px-6 py-5 border-b border-border flex items-center gap-2">
          <Target className="w-4 h-4 text-forest-700" />
          <h2 className="font-serif font-bold text-base text-ink">
            Topic Mastery
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th className="w-40">Topic</th>
                <th className="w-24">Course</th>
                <th className="w-32">Confidence</th>
                <th>Status</th>
                <th className="w-32">Action</th>
              </tr>
            </thead>
            <tbody>
              {[
                { topic: 'Photosynthesis', course: 'Biology 101', confidence: 65, status: 'Needs review' },
                { topic: 'Cell Structure', course: 'Biology 101', confidence: 85, status: 'Mastered' },
                { topic: "Newton's Laws", course: 'Physics 201', confidence: 40, status: 'Weak' },
                { topic: 'Calculus Derivatives', course: 'Math 301', confidence: 55, status: 'Needs review' },
              ].map((t, i) => (
                <tr key={i}>
                  <td className="text-ink font-medium">{t.topic}</td>
                  <td className="text-mute whitespace-nowrap">{t.course}</td>
                  <td>
                    <div className="w-full h-2 bg-forest-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${masteryBarClass(
                          t.confidence
                        )}`}
                        style={{ width: t.confidence + '%' }}
                      />
                    </div>
                    <p className="text-[10px] text-mute mt-1">
                      {t.confidence}%
                    </p>
                  </td>
                  <td>
                    <Badge
                      variant={
                        t.status === 'Weak'
                          ? 'error'
                          : t.status === 'Mastered'
                          ? 'success'
                          : 'warning'
                      }
                    >
                      {t.status}
                    </Badge>
                  </td>
                  <td>
                    <Button variant="ghost" size="sm" onClick={() => {}}>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        Review
                      </span>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}