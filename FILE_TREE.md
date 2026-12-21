# Academia AI — File Tree

> Generated from the workspace. `.git`, `node_modules`, `dist`, and build output are omitted.
> Read [PROJECT_HANDOFF.md](PROJECT_HANDOFF.md) first for scope, known gaps, and current verification.

```text
Full project FYP/
├── Student_buddy/
│   ├── backend/
│   │   ├── src/
│   │   │   ├── config/
│   │   │   │   └── db.js
│   │   │   ├── controllers/
│   │   │   │   ├── adminController.js
│   │   │   │   ├── authController.js
│   │   │   │   ├── courseController.js
│   │   │   │   ├── dashboardController.js
│   │   │   │   ├── leaderboardController.js
│   │   │   │   ├── materialController.js
│   │   │   │   ├── notificationController.js
│   │   │   │   ├── progressController.js
│   │   │   │   ├── quizController.js
│   │   │   │   ├── ragController.js
│   │   │   │   ├── revisionController.js
│   │   │   │   ├── studyPlanController.js
│   │   │   │   ├── supportController.js
│   │   │   │   ├── syllabusController.js
│   │   │   │   ├── taskController.js
│   │   │   │   └── timetableController.js
│   │   │   ├── middleware/
│   │   │   │   ├── admin.js
│   │   │   │   ├── audit.js
│   │   │   │   ├── auth.js
│   │   │   │   ├── errorHandler.js
│   │   │   │   ├── security.js
│   │   │   │   └── upload.js
│   │   │   ├── models/
│   │   │   │   ├── Chat.js
│   │   │   │   ├── AuditLog.js
│   │   │   │   ├── Course.js
│   │   │   │   ├── Material.js
│   │   │   │   ├── MaterialFile.js
│   │   │   │   ├── Notification.js
│   │   │   │   ├── Quiz.js
│   │   │   │   ├── RevisionRecord.js
│   │   │   │   ├── StudyPlan.js
│   │   │   │   ├── SupportIssue.js
│   │   │   │   ├── Syllabus.js
│   │   │   │   ├── Task.js
│   │   │   │   ├── Timetable.js
│   │   │   │   └── User.js
│   │   │   ├── routes/
│   │   │   │   ├── admin.js
│   │   │   │   ├── auth.js
│   │   │   │   ├── course.js
│   │   │   │   ├── dashboard.js
│   │   │   │   ├── leaderboard.js
│   │   │   │   ├── material.js
│   │   │   │   ├── notification.js
│   │   │   │   ├── progress.js
│   │   │   │   ├── quiz.js
│   │   │   │   ├── rag.js
│   │   │   │   ├── revision.js
│   │   │   │   ├── studyPlan.js
│   │   │   │   ├── support.js
│   │   │   │   ├── syllabus.js
│   │   │   │   ├── task.js
│   │   │   │   └── timetable.js
│   │   │   ├── services/
│   │   │   │   ├── emailService.js
│   │   │   │   └── gemini.js
│   │   │   └── lib/
│   │   │       └── quizScoring.js
│   │   ├── test/
│   │   │   └── quizScoring.test.js
│   │   ├── .env
│   │   ├── .env.example
│   │   ├── .gitignore
│   │   ├── backend_err.log
│   │   ├── backend_out.log
│   │   ├── package-lock.json
│   │   ├── package.json
│   │   ├── server.js
│   │   └── server.js.bak
│   ├── frontend/
│   │   ├── public/
│   │   │   └── favicon.svg
│   │   ├── src/
│   │   │   ├── api/
│   │   │   │   ├── admin.js
│   │   │   │   ├── auth.js
│   │   │   │   ├── axios.js
│   │   │   │   ├── courses.js
│   │   │   │   ├── dashboard.js
│   │   │   │   ├── materials.js
│   │   │   │   ├── notifications.js
│   │   │   │   ├── progress.js
│   │   │   │   ├── quizzes.js
│   │   │   │   ├── rag.js
│   │   │   │   ├── revision.js
│   │   │   │   ├── studyPlans.js
│   │   │   │   ├── support.js
│   │   │   │   ├── syllabus.js
│   │   │   │   ├── tasks.js
│   │   │   │   └── timetable.js
│   │   │   ├── assets/
│   │   │   ├── components/
│   │   │   │   ├── domain/
│   │   │   │   │   ├── CourseCard.jsx
│   │   │   │   │   ├── MaterialCard.jsx
│   │   │   │   │   ├── QuizCard.jsx
│   │   │   │   │   ├── SourceCitation.jsx
│   │   │   │   │   ├── TaskItem.jsx
│   │   │   │   │   └── TimetableRow.jsx
│   │   │   │   ├── forms/
│   │   │   │   │   ├── CourseForm.jsx
│   │   │   │   │   ├── MaterialUploadForm.jsx
│   │   │   │   │   ├── QuizForm.jsx
│   │   │   │   │   ├── TaskForm.jsx
│   │   │   │   │   └── TimetableForm.jsx
│   │   │   │   ├── layout/
│   │   │   │   │   ├── AIFloatingChat.jsx
│   │   │   │   │   ├── AIFloatingIcon.jsx
│   │   │   │   │   ├── AppShell.jsx
│   │   │   │   │   ├── ProtectedRoute.jsx
│   │   │   │   │   ├── Sidebar.jsx
│   │   │   │   │   └── Topbar.jsx
│   │   │   │   └── ui/
│   │   │   │       ├── Badge.jsx
│   │   │   │       ├── Button.jsx
│   │   │   │       ├── Card.jsx
│   │   │   │       ├── EmptyState.jsx
│   │   │   │       ├── index.js
│   │   │   │       ├── Input.jsx
│   │   │   │       ├── Modal.jsx
│   │   │   │       ├── ProgressBar.jsx
│   │   │   │       ├── Select.jsx
│   │   │   │       ├── Spinner.jsx
│   │   │   │       └── Toast.jsx
│   │   │   ├── context/
│   │   │   │   ├── AuthContext.jsx
│   │   │   │   └── ThemeContext.jsx
│   │   │   ├── hooks/
│   │   │   │   ├── useAuth.js
│   │   │   │   ├── useChatHistory.js
│   │   │   │   ├── useCourses.js
│   │   │   │   ├── useDashboard.js
│   │   │   │   ├── useMaterials.js
│   │   │   │   ├── useQuizzes.js
│   │   │   │   ├── useSyllabus.js
│   │   │   │   ├── useTaskForm.js
│   │   │   │   ├── useTasks.js
│   │   │   │   └── useTimetable.js
│   │   │   ├── lib/
│   │   │   │   ├── askHelpers.js
│   │   │   │   ├── format.js
│   │   │   │   └── validators.js
│   │   │   ├── pages/
│   │   │   │   ├── auth/
│   │   │   │   │   ├── ForgotPassword.jsx
│   │   │   │   │   ├── Login.jsx
│   │   │   │   │   ├── NotFound.jsx
│   │   │   │   │   └── Register.jsx
│   │   │   │   ├── Courses/
│   │   │   │   │   ├── CourseDetails.jsx
│   │   │   │   │   └── CoursesList.jsx
│   │   │   │   ├── Materials/
│   │   │   │   │   ├── MaterialsList.jsx
│   │   │   │   │   └── UploadMaterial.jsx
│   │   │   │   ├── Quizzes/
│   │   │   │   │   ├── QuizAttempt.jsx
│   │   │   │   │   ├── QuizResults.jsx
│   │   │   │   │   └── QuizzesList.jsx
│   │   │   │   ├── Admin.jsx
│   │   │   │   ├── AskAI_backup.jsx
│   │   │   │   ├── AskAI_new.txt
│   │   │   │   ├── AskAI.jsx
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── Help.jsx
│   │   │   │   ├── Leaderboard.jsx
│   │   │   │   ├── Notifications.jsx
│   │   │   │   ├── Progress.jsx
│   │   │   │   ├── RevisionCenter.jsx
│   │   │   │   ├── Settings.jsx
│   │   │   │   ├── StudyPlanner.jsx
│   │   │   │   ├── Syllabus.jsx
│   │   │   │   ├── Tasks.jsx
│   │   │   │   └── Timetable.jsx
│   │   │   ├── styles/
│   │   │   │   └── gold.css
│   │   │   ├── App.jsx
│   │   │   ├── index.css
│   │   │   ├── index.css.modified
│   │   │   └── main.jsx
│   │   ├── tests/
│   │   │   ├── askHelpers.test.mjs
│   │   │   ├── exports.test.mjs
│   │   │   └── imports.test.mjs
│   │   ├── .env
│   │   ├── .env.example
│   │   ├── .gitignore
│   │   ├── frontend_err.log
│   │   ├── frontend_out.log
│   │   ├── index.html
│   │   ├── package-lock.json
│   │   ├── package.json
│   │   ├── postcss.config.js
│   │   ├── stylelint.config.js
│   │   ├── tailwind.config.js
│   │   ├── tmp.txt
│   │   └── vite.config.js
│   ├── package-lock.json
│   ├── project.md
│   ├── server2.err
│   └── server2.out
├── FILE_TREE.md
├── PROJECT_HANDOFF.md
├── README_ATLAS_SETUP.md
├── prompt.md
└── .gitignore
```
