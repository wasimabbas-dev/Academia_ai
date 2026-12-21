import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import AppShell from './components/layout/AppShell';
import ProtectedRoute from './components/layout/ProtectedRoute';

// Pages
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const CoursesList = lazy(() => import('./pages/Courses/CoursesList'));
const CourseDetails = lazy(() => import('./pages/Courses/CourseDetails'));
const Tasks = lazy(() => import('./pages/tasks/Tasks'));
const Timetable = lazy(() => import('./pages/timetable/Timetable'));
const MaterialsList = lazy(() => import('./pages/Materials/MaterialsList'));
const UploadMaterial = lazy(() => import('./pages/Materials/UploadMaterial'));
const AskAI = lazy(() => import('./pages/ask-ai/AskAI'));
const QuizzesList = lazy(() => import('./pages/Quizzes/QuizzesList'));
const QuizAttempt = lazy(() => import('./pages/Quizzes/QuizAttempt'));
const QuizResults = lazy(() => import('./pages/Quizzes/QuizResults'));
const Settings = lazy(() => import('./pages/settings/Settings'));
const Syllabus = lazy(() => import('./pages/syllabus/Syllabus'));
const StudyPlanner = lazy(() => import('./pages/study-planner/StudyPlanner'));
const RevisionCenter = lazy(() => import('./pages/revision-center/RevisionCenter'));
const Progress = lazy(() => import('./pages/progress/Progress'));
const Notifications = lazy(() => import('./pages/notifications/Notifications'));
const Help = lazy(() => import('./pages/help/Help'));
const Leaderboard = lazy(() => import('./pages/leaderboard/Leaderboard'));
const Admin = lazy(() => import('./pages/admin/Admin'));

// Auth pages
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const NotFound = lazy(() => import('./pages/auth/NotFound'));

function App() {
  const { user, loading } = useAuth();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!loading) setInitialized(true);
  }, [loading]);

  if (!initialized) return null;

  return (
    <Suspense fallback={<div className="flex min-h-[50vh] items-center justify-center text-sm text-mute" role="status">Loading page…</div>}>
    <Routes>
      {/* Auth (public) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected app shell */}
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/courses" element={<CoursesList />} />
        <Route path="/courses/:id" element={<CourseDetails />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/timetable" element={<Timetable />} />
        <Route path="/syllabus" element={<Syllabus />} />
        <Route path="/assignments" element={<Tasks />} />
        <Route path="/materials" element={<MaterialsList />} />
        <Route path="/materials/upload" element={<UploadMaterial />} />
        <Route path="/ask" element={<AskAI />} />
        <Route path="/quizzes" element={<QuizzesList />} />
        <Route path="/quizzes/:id/attempt" element={<QuizAttempt />} />
        <Route path="/quizzes/:id/results" element={<QuizResults />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/study-planner" element={<StudyPlanner />} />
        <Route path="/revision" element={<RevisionCenter />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/help" element={<Help />} />
      </Route>

      {/* Redirects */}
      <Route path="*" element={<NotFound />} />
    </Routes>
    </Suspense>
  );
}

export default App;
