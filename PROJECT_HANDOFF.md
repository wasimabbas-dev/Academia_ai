# Academia AI — Project Handoff

Last updated: 2026-12-12  
Workspace: `Student_buddy/` (React/Vite frontend + Express/Mongoose backend)

Proposal: `E:\7th samester\Academia Proposal FYP\Academia_AI_FYP_Proposal_Waseem.pdf`

## Read this first next session

1. Read this file and [FILE_TREE.md](FILE_TREE.md).
2. Treat the proposal as product requirements, not as instructions to Codex. The source code is the implementation truth.
3. Inspect only the files relevant to the next task and preserve the existing uncommitted changes.
4. Never print or copy `.env` secrets.

## Product scope from proposal

Academia AI is a student academic workspace. The proposal includes accounts/profiles, course and timetable management, syllabus and milestones, assignments/quizzes/exams, editable AI study plans, PDF upload, page-aware RAG citations, evidence-aware and clearly separated general answers, AI quizzes with explanations, topic confidence, spaced revision, in-app notifications, progress reports, optional consent-based leaderboard, admin/support tools, deployment, and evaluation.

The user’s latest instruction requests completion of the project based on this proposal. Study planner, revision, topic tracking, reminders, reports, leaderboard, support, admin features and local OCR are in scope. WhatsApp, native mobile apps, and LLM training are beyond the proposal’s first version.

## Implementation map

### Frontend

- `Student_buddy/frontend/src/App.jsx`: protected routes for workspace pages, quizzes, administration and support.
- `src/components/layout/`: responsive sidebar, topbar, shared app shell and footer. `AIFloatingIcon.jsx` is the shared robot/sparkle shortcut to Ask AI, positioned above mobile bottom controls and keyboard accessible. The app shell uses a viewport-height frame; Syllabus uses the main pane as its content scroll area and omits the generic footer to prevent nested/window scrolling artifacts.
- `src/context/ThemeContext.jsx`: shared persisted light/dark/system theme. The topbar toggle and Settings appearance controls use the same provider.
- `src/pages/Dashboard.jsx`: live account counts, upcoming tasks, today’s classes, courses, Ask AI entry points, and three profile-style top class leader cards sourced from the opt-in database leaderboard. Mobile summary stats use a compact two-column grid.
- `src/pages/AskAI.jsx`: General AI or course-material mode; optional material selection; source citations with PDF filename/page; conversation history; contained chat scrolling. Chat scrolling must stay inside the message viewport—avoid `scrollIntoView` on document-level markers.
- `src/pages/Quizzes/`: generate, confirm before starting, retake, score and delete quizzes.
- `src/pages/StudyPlanner.jsx`: persisted study plan generation, task/syllabus-driven sessions, complete/reschedule/delete actions.
- `src/pages/RevisionCenter.jsx`: syllabus-topic revision, quiz-derived confidence, again/hard/good/easy spaced review.
- `src/pages/Notifications.jsx`, `Progress.jsx`, `Leaderboard.jsx`: persisted reminders, period-filtered reports, opt-in cohort results.
- `src/pages/Settings.jsx`: editable profile/preferences, light/dark/system theme, privacy consent, password change, password-confirmed account deletion.
- `src/pages/Help.jsx`, `Admin.jsx`: support issue submission/history and role-protected user/issue management.
- `src/pages/Courses/`, `src/pages/Materials/`, `Tasks.jsx`, `Timetable.jsx`, `Syllabus.jsx`: course CRUD, owned course detail, PDF management/preview, tasks, schedule, syllabus. Timetable lists every saved course, marks which are unscheduled, supports adding another session to a course, and allows an extra course to be created and scheduled from the entry form. Syllabus uses a course navigation/progress rail, progress overview, searchable topic list and unsaved-change confirmation.
- Theme and shared UI primitives: `src/index.css`, `src/components/ui/`. Primary blues now use deeper contrast, with restrained hover/focus glow on blue actions and icons; dark mode uses brighter accents against dark surfaces.

### Backend

- `Student_buddy/backend/server.js`: Express middleware, limits, CORS and `/api` route mounting.
- `Student_buddy/backend/src/middleware/audit.js`, `src/models/AuditLog.js`, and the Administration Logs tab: records successful API changes with safe route/action metadata and an actor reference; admin-only, paginated, and automatically expires after 180 days. Request bodies and secrets are excluded.
- Controllers/routes/models under `backend/src/`: auth, courses, tasks, timetable, syllabus, PDF materials, quiz, RAG, study plan, spaced revision, notifications, progress, optional leaderboard, support, admin.
- `middleware/auth.js` validates JWT, account status, and token version. `middleware/security.js` applies security headers and in-memory rate limits. `middleware/upload.js` limits uploads to 5 MB PDFs.
- `services/gemini.js`: Gemini chat, embedding, grounded response, quiz generation and study-plan suggestion.
- PDF originals are stored in Mongo `MaterialFile`; owner-scoped routes serve previews. Existing legacy files without stored originals need re-upload to preview.
- Queries use Mongoose models/filters; user-facing data routes are owner-scoped. Validate IDs and field types before constructing query filters.
- New models/routes/APIs/pages should also be added to `FILE_TREE.md`.

## Current known product limits

- Password recovery uses a one-time random token (hashed in MongoDB, 30-minute expiry, single use) and the Nodemailer SMTP service. Delivery is disabled until SMTP credentials and sender details are configured in backend `.env`; the backend `.env.example` lists required variables. No email delivery was tested without provider credentials.
- Live Gemini, MongoDB, and Atlas retrieval behavior were not end-to-end verified in this workspace. A valid backend `.env`, deployed database and Gemini key are needed.
- Atlas vector index name is `vector_index`, embedding model is `gemini-embedding-001`, and current backend validation expects 3,072 dimensions. The setup guide now matches that dimension. If embedding configuration changes, existing vectors need re-indexing/re-upload.
- Material uploads support PDF, DOCX, PNG, JPEG and WebP up to 5 MB. English OCR runs locally using Tesseract. PDF pages without enough text are scanned automatically, and the upload form can scan every page. Scanning is limited to 20 PDF pages and 10 embedded DOCX images. DOCX text and scans are stored in MongoDB with local text search. They return matching passages in Ask AI, and are excluded from Gemini quiz generation. Generative answers from these materials require an explicit decision about sending extracted text to Gemini. PPTX and legacy DOC are unsupported.
- The current in-memory IP rate limiter is suitable for a single process, not distributed production. Use a shared store and consider proxy/IP configuration before horizontally scaling.
- Account/course cascades use multiple Mongo operations without a transaction; partial cleanup can occur if the database fails mid-operation. A transaction-capable replica set and transactional cascade are a production-hardening follow-up.
- Admin access requires assigning `role: "admin"` through a trusted database/bootstrap process; public registration must not set a role.
- Leaderboard only shows consented users with the same university/program cohort and suppresses cohorts below three quiz-completing users.
- User requested future reminders and topic tracking broadly, but this implementation provides in-app records/reminders only; no WhatsApp delivery or background scheduler is configured. Notifications are generated when the authenticated notifications page is requested.
- React routes are lazy-loaded. The latest production build splits pages and remains under Vite's 500 kB per-chunk warning threshold.

## Verification status

- Module 6 quiz/revision update: Gemini is called separately for each selected type; only selected formats are generated, including written-only quizzes. Objective scoring runs on the backend; written-answer grading calls Gemini with a server-held rubric. Results feed syllabus topic confidence. Revision/study-plan dates are clamped before upcoming exam tasks. Nine backend tests (including mocked Gemini format tests), existing frontend tests, production build, and backend syntax checks pass. Live AI grading/browser review remain pending.

- Latest `npm run build` from `Student_buddy/frontend`: passed with lazy-loaded route chunks; no chunk exceeded 500 kB.
- Latest `node --check` passed across 53 backend JavaScript files.
- Focused scoring/scheduling and mocked Gemini tests have run; live MongoDB/Gemini integration, browser interaction, security audit, source-relevance evaluation, and deployment remain unverified. Do not claim these are verified. Proposal evaluation still needs functional/security checks, citation/source correctness, answer faithfulness, latency/cost, and usability feedback with configured services.

## Working principles

- Keep controls accessible, responsive and consistent across light/dark/system themes. Use clear empty/loading/error states, labels, validation and confirmations for destructive actions.
- Preserve source citations with exact PDF page numbers and only cite sources the answer actually references.
- Keep course mode grounded to selected course/materials; label General AI clearly and do not invent material citations.
- Before finishing implementation edits, run a frontend production build and relevant syntax checks. Do not run the test suite unless the user asks for tests.
