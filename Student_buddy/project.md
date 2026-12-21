# 🎓 Student Buddy - Full Project Documentation

> **Current continuation status:** Read this section first when resuming work. The codebase is the source of truth; older sections below may omit features added later.
>
> - **Module 2 — Accounts and security:** Core implementation is present: registration validation, bcrypt password hashing, login, 7-day JWTs, protected frontend routes and backend APIs, logout, token-version invalidation, suspended-account checks, and owner-scoped data queries. Google OAuth is not implemented. Authentication has not been verified end-to-end against a live database.
> - **Module 3 — Academic management:** Dashboard, courses, timetable, syllabus, tasks/deadlines are implemented in frontend and backend. They have not yet been verified as complete user flows against a live database.
> - **Most recent checks (2026-12-21):** Frontend production build passed with no chunk above 500 kB; all 9 backend tests and all 3 frontend test files passed. Live Gemini/Mongo end-to-end flows and physical mobile/tablet device checks remain unverified.
> - **Next task:** Finish configured-service end-to-end checks and deploy to the chosen hosting target. Do not start duplicate local servers or expose `.env` values.
> - **Bundle warning resolved:** Page routes use React lazy loading and each production JS chunk is now under 500 kB.
> - **Known boundaries:** Password-reset flow and Nodemailer SMTP transport are implemented, but email delivery stays disabled until SMTP provider credentials are added to backend `.env`. Scanned-PDF OCR is unsupported; reminders are in-app and generated when notifications are requested (no background scheduler/WhatsApp); deployment and proposal evaluation are unverified. See `PROJECT_HANDOFF.md` for the broader feature map and limitations.
> - **Module 6 update:** Quiz items support multiple choice, fill-in-the-blank, and short written responses. Objective answers are scored on the backend; written responses are graded by Gemini against a server-held rubric. Attempts persist per-question scores/feedback and feed syllabus-topic confidence. The Revision Center links to topic-specific test creation. Revision and study-plan dates are clamped before upcoming exam tasks. Written response text is sent to Gemini for grading; avoid including personal identifiers in answers.
> - **Latest checks (2026-12-21):** `npm test` in `Student_buddy/backend` passes 9 scoring/scheduling and mocked Gemini format-generation tests. Frontend `node --test tests/*.test.mjs` passes all 3 test files (15 helper assertions and import/export audits). `npm run build` passes; largest initial JS chunk is 243.22 kB and Vite's 500 kB warning is gone. Mobile layouts were reviewed in source (breakpoint styles and bottom navigation); physical viewport/device checks, live AI grading and full browser end-to-end review remain pending.

> MERN Stack AI-Powered Academic Assistant Platform  
> Backend: Node.js + Express + MongoDB Atlas | Frontend: React + Vite + Tailwind CSS  
> AI: Google Gemini API (v1beta) for RAG Q&A and Quiz Generation

---

## 📁 Project Root Structure

```
Student_buddy/
├── backend/                 # Node.js + Express API server
│   ├── server.js            # Entry point: Express app, CORS, routes, DB connection, listener
│   ├── .env                 # Backend environment variables (PORT, MONGO_URI, JWT_SECRET, GEMINI_API_KEY)
│   ├── .env.example         # Template for backend .env
│   ├── package.json         # Backend dependencies & scripts
│   ├── package-lock.json
│   └── src/
│       ├── config/
│       │   └── db.js        # MongoDB connection (mongoose) with event listeners
│       ├── controllers/     # Request handlers (business logic)
│       ├── middleware/      # Auth, error handling, file upload middleware
│       ├── models/          # Mongoose schemas & models
│       ├── routes/          # Express route definitions
│       └── services/        # External service integrations (Gemini AI)
│
└── frontend/                # React + Vite + Tailwind CSS SPA
    ├── .env                 # Frontend environment variables (VITE_API_URL)
    ├── .env.example
    ├── package.json
    ├── package-lock.json
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── App.jsx          # React Router: all routes & protected routes
        ├── main.jsx         # React entry point
        ├── api/             # Axios API client instances per module
        ├── hooks/           # Custom React hooks for data fetching
        ├── context/         # React Context (Auth)
        ├── components/      # Reusable UI components
        │   ├── ui/          # Base UI atoms (Button, Input, Modal, Spinner, etc.)
        │   ├── domain/      # Domain components (QuizCard, MaterialCard, etc.)
        │   ├── forms/       # Form components (CourseForm, MaterialUploadForm, etc.)
        │   └── layout/      # Layout shells (AppShell, Sidebar, Topbar, ProtectedRoute)
        ├── lib/             # Utility helpers (formatDate, etc.)
        └── pages/           # Page-level components (Dashboard, Quizzes, AskAI, etc.)

---

## 🔧 BACKEND — Detailed File Reference

### Entry & Configuration

| File | Path | Purpose |
|------|------|---------|
| **server.js** | `backend/server.js` | Express app entry point. Configures CORS, JSON body parser, mounts all route routers under `/api/*`, connects to MongoDB, starts server on `PORT`, registers global error handler. |
| **db.js** | `backend/src/config/db.js` | Mongoose connection to MongoDB Atlas. Logs connection state changes (`connecting`, `connected`, `disconnected`, `error`). Exports `connectDB()` async function. |

### Controllers (Request Handlers)

| File | Path | Purpose |
|------|------|---------|
| **authController.js** | `backend/src/controllers/authController.js` | User registration (`register`) and login (`login`). Hashes passwords with bcrypt, signs JWT tokens (7-day expiry), checks DB connection state before queries. |
| **courseController.js** | `backend/src/controllers/courseController.js` | Course CRUD: `createCourse` (create course linked to user), `getCourses` (fetch all courses for logged-in user). |
| **materialController.js** | `backend/src/controllers/materialController.js` | PDF upload & processing: `uploadMaterial` (parses PDF via pdf-parse, chunks text, generates embeddings via Gemini, saves to Material model), `getMaterials` (list user's materials). |
| **quizController.js** | `backend/src/controllers/quizController.js` | Quiz management: `createQuiz` (manual quiz creation), `getQuizzes` (list user's quizzes), `submitQuiz` (calculate score from answers), **`generateQuiz`** (AI-powered: fetch materials → create quiz with `status: 'generating'` → call Gemini → save questions & set `status: 'ready'` or `'failed'`). |
| **ragController.js** | `backend/src/controllers/ragController.js` | **Ask AI (RAG)**: `askQuestion` — casts IDs to ObjectId, tries vector search ($vectorSearch) on chunks.embedding, falls back to keyword text search, calls `generateGroundedAnswer` via Gemini, returns answer with source citations. |
| **dashboardController.js** | `backend/src/controllers/dashboardController.js` | Dashboard stats: counts total courses, tasks, quizzes, completed quizzes, calculates average score percentage. |
| **syllabusController.js** | `backend/src/controllers/syllabusController.js` | Syllabus CRUD: `upsertSyllabus` (create or update topics for a course), `getSyllabus` (fetch topics by course ID). |
| **taskController.js** | `backend/src/controllers/taskController.js` | Task CRUD: `createTask`, `getTasks` (populated with course), `updateTask` (allowed fields: title, type, dueDate, status). |
| **timetableController.js** | `backend/src/controllers/timetableController.js` | Timetable CRUD: `createEntry` (with time-clash detection), `getEntries` (sorted by day/time), `updateEntry`, `deleteEntry`. |

### Middleware

| File | Path | Purpose |
|------|------|---------|
| **auth.js** | `backend/src/middleware/auth.js` | JWT authentication middleware. Verifies Bearer token, loads user into `req.user`, returns 401 if invalid/missing. |
| **errorHandler.js** | `backend/src/middleware/errorHandler.js` | Global error handler. Handles Mongoose CastError (400), ValidationError (400), duplicate key (409), generic errors (500). |
| **upload.js** | `backend/src/middleware/upload.js` | Multer configuration: memory storage, 5MB limit, PDF-only file filter. Exports `upload.single('file')`. |


### Models (Mongoose Schemas)

| File | Path | Schema Fields | Purpose |
|------|------|---------------|---------|
| **User.js** | `backend/src/models/User.js` | name, email (unique), password, role (student/admin) | User accounts & authentication |
| **Course.js** | `backend/src/models/Course.js` | user, title, code, instructor, materials (array of ObjectIds), materialCount | Academic courses owned by users |
| **Material.js** | `backend/src/models/Material.js` | user, course, fileName, extractedText, chunks[{text, page, embedding}], chunkCount | Uploaded PDF content with embedded text chunks for RAG |
| **Quiz.js** | `backend/src/models/Quiz.js` | user, course, title, questions[{questionText, options[4], correctAnswer, explanation}], score, status (generating/ready/failed) | AI-generated & manual quizzes with MCQ questions |
| **Task.js** | `backend/src/models/Task.js` | user, course, title, type (assignment/quiz/exam), dueDate, status (pending/completed) | Academic tasks & assignments |
| **Timetable.js** | `backend/src/models/Timetable.js` | user, course, day, startTime, endTime, room | Weekly class schedule with clash detection |
| **Syllabus.js** | `backend/src/models/Syllabus.js` | user, course, topics[{title, isCompleted}] | Course syllabus topic tracking |

### Routes (Express Routers)

| File | Path | Base Path | Routes |
|------|------|-----------|--------|
| **auth.js** | `backend/src/routes/auth.js` | `/api/auth` | `POST /register`, `POST /login`, `GET /me` (protected) |
| **course.js** | `backend/src/routes/course.js` | `/api/courses` | `POST /`, `GET /` (all protected) |
| **material.js** | `backend/src/routes/material.js` | `/api/materials` | `POST /upload` (multer + uploadMaterial), `GET /` (all protected) |
| **quiz.js** | `backend/src/routes/quiz.js` | `/api/quizzes` | `POST /` (createQuiz), `GET /` (getQuizzes), **`POST /generate`** (generateQuiz), `POST /:id/submit` (submitQuiz) |
| **rag.js** | `backend/src/routes/rag.js` | `/api/rag` | `POST /ask` (askQuestion — all protected) |
| **dashboard.js** | `backend/src/routes/dashboard.js` | `/api/dashboard` | `GET /stats` (protected) |
| **syllabus.js** | `backend/src/routes/syllabus.js` | `/api/syllabus` | `POST /` (upsertSyllabus), `GET /:courseId` (getSyllabus) |
| **task.js** | `backend/src/routes/task.js` | `/api/tasks` | `POST /`, `GET /`, `PUT /:id` (all protected) |
| **timetable.js** | `backend/src/routes/timetable.js` | `/api/timetable` | `POST /`, `GET /`, `PUT /:id`, `DELETE /:id` (all protected) |

### Services

| File | Path | Purpose |
|------|------|---------|
| **gemini.js** | `backend/src/services/gemini.js` | Google Gemini API integration (v1beta REST). `embedTexts` / `embedQuery` (embedding model), `generateGroundedAnswer` (RAG Q&A), **`generateQuizQuestions`** (AI quiz generation with strict JSON parsing). Uses `gemini-3.5-flash` (verified working model). |


---

## 🖥️ FRONTEND — Detailed File Reference

### Entry & Configuration

| File | Path | Purpose |
|------|------|---------|
| **App.jsx** | `frontend/src/App.jsx` | React Router configuration. Defines all public routes (/login, /register) and protected routes (Dashboard, Courses, Materials, Quizzes, AskAI, Tasks, Timetable, Settings). Wraps protected routes in `ProtectedRoute`. |
| **main.jsx** | `frontend/src/main.jsx` | React DOM entry point. Renders `<App />` into the root element. |
| **axios.js** | `frontend/src/api/axios.js` | Axios instance with baseURL `VITE_API_URL` (default `http://localhost:8080/api`). Attaches JWT from localStorage on each request. Handles 401 → logout + redirect to /login. |

### API Clients

| File | Path | Purpose |
|------|------|---------|
| **auth.js** | `frontend/src/api/auth.js` | Auth API calls: login, register, get me |
| **courses.js** | `frontend/src/api/courses.js` | Course API: list, create |
| **materials.js** | `frontend/src/api/materials.js` | Material API: list, upload |
| **quizzes.js** | `frontend/src/api/quizzes.js` | Quiz API: list, create, **generate** (`POST /quizzes/generate`), submit |
| **rag.js** | `frontend/src/api/rag.js` | RAG API: ask question |
| **dashboard.js** | `frontend/src/api/dashboard.js` | Dashboard stats API |
| **tasks.js** | `frontend/src/api/tasks.js` | Task API: list, create, update |
| **timetable.js** | `frontend/src/api/timetable.js` | Timetable API: list, create, update, delete |
| **syllabus.js** | `frontend/src/api/syllabus.js` | Syllabus API: upsert, get by course |


### Components — UI Atoms

| File | Path | Purpose |
|------|------|---------|
| **Button.jsx** | `frontend/src/components/ui/Button.jsx` | Reusable primary button (`btn-primary` class) |
| **Input.jsx** | `frontend/src/components/ui/Input.jsx` | Labeled text input with error display |
| **Modal.jsx** | `frontend/src/components/ui/Modal.jsx` | Backdrop modal overlay with close-on-click-outside |
| **Spinner.jsx** | `frontend/src/components/ui/Spinner.jsx` | Loading spinner (animated) |
| **Card.jsx** | `frontend/src/components/ui/Card.jsx` | Generic card container |
| **Badge.jsx** | `frontend/src/components/ui/Badge.jsx` | Status badge with variant colors (success, default, etc.) |
| **EmptyState.jsx** | `frontend/src/components/ui/EmptyState.jsx` | Empty state with title, subtitle, optional action |
| **ProgressBar.jsx** | `frontend/src/components/ui/ProgressBar.jsx` | Circular/linear progress bar for quiz scores |
| **Select.jsx** | `frontend/src/components/ui/Select.jsx` | Styled select dropdown |
| **Toast.jsx** | `frontend/src/components/ui/Toast.jsx` | Toast notification system |
| **index.js** | `frontend/src/components/ui/index.js` | Barrel export for all UI components |

### Components — Domain

| File | Path | Purpose |
|------|------|---------|
| **QuizCard.jsx** | `frontend/src/components/domain/QuizCard.jsx` | Quiz summary card: title, course, status badge, score, links to attempt |
| **MaterialCard.jsx** | `frontend/src/components/domain/MaterialCard.jsx` | Material summary card: filename, pages, chunks, preview |
| **CourseCard.jsx** | `frontend/src/components/domain/CourseCard.jsx` | Course summary card |
| **TaskItem.jsx** | `frontend/src/components/domain/TaskItem.jsx` | Task list item |
| **TimetableRow.jsx** | `frontend/src/components/domain/TimetableRow.jsx` | Timetable table row |
| **SourceCitation.jsx** | `frontend/src/components/domain/SourceCitation.jsx` | RAG answer source citation (page, file, snippet) |

### Components — Forms

| File | Path | Purpose |
|------|------|---------|
| **CourseForm.jsx** | `frontend/src/components/forms/CourseForm.jsx` | Create course form |
| **MaterialUploadForm.jsx** | `frontend/src/components/forms/MaterialUploadForm.jsx` | PDF upload form for materials |
| **QuizForm.jsx** | `frontend/src/components/forms/QuizForm.jsx` | Manual quiz creation form |
| **TaskForm.jsx** | `frontend/src/components/forms/TaskForm.jsx` | Create/edit task form |
| **TimetableForm.jsx** | `frontend/src/components/forms/TimetableForm.jsx` | Create/edit timetable entry form |


### Pages

| File | Path | Purpose |
|------|------|---------|
| **Dashboard.jsx** | `frontend/src/pages/Dashboard.jsx` | Dashboard overview: stats cards (courses, tasks, quizzes, avg score) |
| **CoursesList.jsx** | `frontend/src/pages/Courses/CoursesList.jsx` | List of user's courses |
| **CourseDetails.jsx** | `frontend/src/pages/Courses/CourseDetails.jsx` | Single course detail view |
| **MaterialsList.jsx** | `frontend/src/pages/Materials/MaterialsList.jsx` | List of uploaded materials with upload button |
| **UploadMaterial.jsx** | `frontend/src/pages/Materials/UploadMaterial.jsx` | PDF upload page |
| **QuizzesList.jsx** | `frontend/src/pages/Quizzes/QuizzesList.jsx` | **Quiz list with "Generate Quiz" button + modal** (select course, num questions, loading state) |
| **QuizAttempt.jsx** | `frontend/src/pages/Quizzes/QuizAttempt.jsx` | **Take a quiz**: radio buttons per question, submit, calculates score |
| **QuizResults.jsx** | `frontend/src/pages/Quizzes/QuizResults.jsx` | Quiz result: score percentage, progress bar |
| **AskAI.jsx** | `frontend/src/pages/AskAI.jsx` | **Ask AI (RAG)**: select course, ask question, get AI answer with source citations |
| **Tasks.jsx** | `frontend/src/pages/Tasks.jsx` | Task list with create/update |
| **Timetable.jsx** | `frontend/src/pages/Timetable.jsx` | Weekly timetable view |
| **Settings.jsx** | `frontend/src/pages/Settings.jsx` | User settings |
| **Login.jsx** | `frontend/src/pages/auth/Login.jsx` | Login page |
| **Register.jsx** | `frontend/src/pages/auth/Register.jsx` | Register page |
| **NotFound.jsx** | `frontend/src/pages/auth/NotFound.jsx` | 404 page |

### Components — Layout

| File | Path | Purpose |
|------|------|---------|
| **AppShell.jsx** | `frontend/src/components/layout/AppShell.jsx` | Main layout shell with Sidebar + Topbar + content area |
| **Sidebar.jsx** | `frontend/src/components/layout/Sidebar.jsx` | Navigation sidebar |
| **Topbar.jsx** | `frontend/src/components/layout/Topbar.jsx` | Top header bar with user info |

---

## 🗂️ BACKEND API ENDPOINTS SUMMARY

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login & get JWT | No |
| GET | `/api/auth/me` | Get current user | Yes |
| POST | `/api/courses` | Create course | Yes |
| GET | `/api/courses` | List user's courses | Yes |
| POST | `/api/materials/upload` | Upload & process PDF | Yes |
| GET | `/api/materials` | List user's materials | Yes |
| POST | `/api/quizzes` | Create manual quiz | Yes |
| GET | `/api/quizzes` | List user's quizzes | Yes |
| POST | `/api/quizzes/generate` | **AI generate quiz from materials** | Yes |
| POST | `/api/quizzes/:id/submit` | Submit quiz answers & get score | Yes |
| POST | `/api/rag/ask` | **Ask AI (RAG) question** | Yes |
| GET | `/api/dashboard/stats` | Dashboard statistics | Yes |
| POST | `/api/syllabus` | Upsert syllabus topics | Yes |
| GET | `/api/syllabus/:courseId` | Get syllabus by course | Yes |
| POST | `/api/tasks` | Create task | Yes |
| GET | `/api/tasks` | List user's tasks | Yes |
| PUT | `/api/tasks/:id` | Update task | Yes |
| POST | `/api/timetable` | Create timetable entry | Yes |
| GET | `/api/timetable` | List timetable entries | Yes |
| PUT | `/api/timetable/:id` | Update timetable entry | Yes |
| DELETE | `/api/timetable/:id` | Delete timetable entry | Yes |

---

## 🔄 DATA FLOW — KEY FEATURES

### 1. Ask AI (RAG) Flow
1. User selects a course and asks a question on `/ask`
2. `ragController.askQuestion` casts `userId` & `courseId` to `mongoose.Types.ObjectId`
3. Tries **vector search** on `chunks.embedding` via MongoDB Atlas `$vectorSearch`
4. Falls back to **keyword text search** on `chunks.text` if vector search returns nothing
5. Passes matched chunks to `generateGroundedAnswer` → Gemini API (`v1beta`, `gemini-3.5-flash`)
6. Returns AI-generated answer with source citations (page, filename, snippet)

### 2. AI Quiz Generation Flow
1. User clicks "Generate Quiz" on `/quizzes`, selects course & number of questions
2. `quizController.generateQuiz` fetches `Material` documents for that course
3. Creates `Quiz` document with `status: 'generating'`
4. Calls `generateQuizQuestions` → Gemini API with strict JSON prompt
5. Parses & validates JSON response, saves questions, sets `status: 'ready'`
6. On Gemini error, sets `status: 'failed'`
7. Frontend polls/refetches quiz list, displays quiz when `status === 'ready'`
8. User attempts quiz on `/quizzes/:id/attempt`, submits answers, sees score on `/quizzes/:id/results`

### 3. Material Upload Flow
1. User uploads PDF on `/materials/upload`
2. `materialController.uploadMaterial` parses PDF text via `pdf-parse`
3. Splits text into overlapping chunks (~1500 chars, 200 overlap)
4. Generates embeddings for each chunk via Gemini `batchEmbedContents`
5. Saves `Material` document with `extractedText`, `chunks` (with embeddings), `chunkCount`
6. Links material to `Course` and updates `materialCount`

---

## 🛠️ ENVIRONMENT VARIABLES

### Backend (`.env`)
```
PORT=8080
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/academia_ai?retryWrites=true&w=majority
JWT_SECRET=<64-char-hex-string>
GEMINI_API_KEY=<google-gemini-api-key>
```

### Frontend (`.env`)
```
VITE_API_URL=http://localhost:8080/api
```

---

## 📦 TECH STACK

| Layer | Technology |
|-------|-----------|
| Backend Runtime | Node.js (v24) |
| Backend Framework | Express.js |
| Database | MongoDB Atlas (mongoose ODM) |
| Authentication | JWT (jsonwebtoken) + bcryptjs |
| File Upload | Multer (memory storage, PDF only) |
| PDF Parsing | pdf-parse |
| AI / LLM | Google Gemini API (REST v1beta) |
| Embedding Model | `gemini-embedding-001` (3072 dims) |
| Chat Model | `gemini-3.5-flash` |
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| HTTP Client | Axios |
| Routing | React Router DOM |
| State | React Context + custom hooks |

### Custom Hooks

| File | Path | Purpose |
|------|------|---------|
| **useAuth.js** | `frontend/src/hooks/useAuth.js` | Authentication context hook: user, token, login, logout, loading state |
| **useQuizzes.js** | `frontend/src/hooks/useQuizzes.js` | Fetch user's quizzes with loading/error/refetch |
| **useCourses.js** | `frontend/src/hooks/useCourses.js` | Fetch user's courses with loading/error/refetch |
| **useMaterials.js** | `frontend/src/hooks/useMaterials.js` | Fetch user's materials with loading/error/refetch |
| **useDashboard.js** | `frontend/src/hooks/useDashboard.js` | Fetch dashboard statistics |
| **useTasks.js** | `frontend/src/hooks/useTasks.js` | Fetch user's tasks |
| **useTimetable.js** | `frontend/src/hooks/useTimetable.js` | Fetch timetable entries |
| **useSyllabus.js** | `frontend/src/hooks/useSyllabus.js` | Fetch course syllabus |
| **useTaskForm.js** | `frontend/src/hooks/useTaskForm.js` | Task form state management |

### Context

| File | Path | Purpose |
|------|------|---------|
| **AuthContext.jsx** | `frontend/src/context/AuthContext.jsx` | React Context provider for auth state. Manages token in localStorage, exposes login/logout/user to the app. |
