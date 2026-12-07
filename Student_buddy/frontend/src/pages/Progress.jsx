import { useState } from 'react';
import { BarChart3, Activity, GraduationCap, Target, Clock } from 'lucide-react';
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

export default function Progress() {
  const [period, setPeriod] = useState('week');
  const overallProgress = Math.round(COURSE_STATS.reduce((sum, c) => sum + c.progress, 0) / COURSE_STATS.length);

  return (
    <div className="page-container max-w-6xl">
      <div className="page-header mb-10">
        <div>
          <h1 className="page-title">Progress & Analytics</h1>
          <p className="page-description">Track your learning performance across courses.</p>
        </div>
        <div className="flex gap-2">
          {['week', 'month', 'term'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={'px-3 py-2 rounded-lg text-xs font-medium transition-colors ' + (period === p ? 'bg-terra-100 text-terra-700 border border-terra-200' : 'text-mute hover:bg-forest-50 border border-transparent')}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5 mb-10">
        <Card className="p-6">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">Overall Progress</p>
          <p className="font-serif text-3xl font-bold text-ink">{overallProgress}%</p>
          <ProgressBar percentage={overallProgress} className="mt-3" />
        </Card>
        <Card className="p-6">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">Courses</p>
          <p className="font-serif text-2xl font-bold text-ink">{COURSE_STATS.length}</p>
          <p className="text-[10px] text-mute mt-1">Enrolled this term</p>
        </Card>
        <Card className="p-6">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">Quizzes Taken</p>
          <p className="font-serif text-2xl font-bold text-ink">
            {COURSE_STATS.reduce((sum, c) => sum + c.quizzes, 0)}
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-2">Avg. Score</p>
          <p className="font-serif text-2xl font-bold text-ink">
            {Math.round(COURSE_STATS.reduce((sum, c) => sum + c.avgScore, 0) / COURSE_STATS.length)}%
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        <Card className="lg:col-span-2 p-6">
          <div className="section-header mb-6">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-terra-500" />
              <span className="font-serif font-bold text-lg text-ink">Course-wise Performance</span>
            </div>
          </div>
          <div className="space-y-5">
            {COURSE_STATS.map((course) => (
              <div key={course.course} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: course.color === 'forest' ? '#24382F' : course.color === 'terra' ? '#D98C52' : '#c6a15b' }}>
                    {course.course.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-medium text-ink">{course.course}</h4>
                    <p className="text-[10px] text-mute">{course.quizzes} quizzes taken</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-ink">{course.progress}%</p>
                  <p className="text-[10px] text-mute">Avg: {course.avgScore}%</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="section-header mb-6">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-forest-500" />
              <span className="font-serif font-bold text-lg text-ink">Weekly Study Activity</span>
            </div>
          </div>
          <div className="h-48 flex items-end gap-2">
            {WEEKLY_ACTIVITY.map((d) => (
              <div key={d.day} className="flex flex-col items-center gap-1">
                <div
                  className="w-8 rounded-t-lg transition-all duration-500 hover:opacity-80"
                  style={{ height: (d.hours / 3) * 100 + '%', backgroundColor: '#D98C52' }}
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
        </Card>
      </div>

      <div className="card p-6">
        <div className="section-header mb-6">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-terra-500" />
            <span className="font-serif font-bold text-lg text-ink">Topic Mastery</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="table w-full">
            <thead>
              <tr>
                <th className="w-40">Topic</th>
                <th className="w-24">Course</th>
                <th className="w-20">Confidence</th>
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
                  <td className="text-mute">{t.course}</td>
                  <td>
                    <div className="w-full h-2 bg-forest-50 rounded-full overflow-hidden">
                      <div className={'h-full rounded-full' + (t.confidence < 50 ? 'bg-error-dark' : t.confidence < 70 ? 'bg-terra-500' : 'bg-success-dark') + ''} style={{ width: t.confidence + '%' }} />
                    </div>
                    <p className="text-[10px] text-mute mt-1">{t.confidence}%</p>
                  </td>
                  <td>
                    <Badge variant={t.status === 'Weak' ? 'error' : t.status === 'Mastered' ? 'success' : 'warning'} className="text-[10px] px-2 py-0.5">
                      {t.status}
                    </Badge>
                  </td>
                  <td>
                    <Button variant="ghost" size="sm" onClick={() => {}}>
                      <Clock className="w-4 h-4" />
                      Review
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

