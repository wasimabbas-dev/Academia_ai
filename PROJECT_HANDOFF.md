# Academia AI — Project Handoff

Last updated: 2026-12-12  
Workspace: `Student_buddy/` (MERN app)

## Read this first next session

1. Read this note and [FILE_TREE.md](FILE_TREE.md).
2. Inspect only the files relevant to the user's next request. The code is the source of truth if it differs from this summary.
3. Preserve existing local edits. The current work has not been committed.

## Product and proposal

Academia AI is a student study workspace. The proposal's first version covers secure student accounts and course data, PDF-based RAG with page citations, study planning, quizzes, progress/revision support, notifications, and evaluation. WhatsApp and native apps are outside initial scope; OCR is conditional on available time/resources.

The user has explicitly deferred revision reminders/history, week-topic tracking, WhatsApp alerts, and other ongoing/future automation. Do not treat the demo pages for these ideas as finished product features.

Proposal source: `E:\7th samester\Academia Proposal FYP\Academia_AI_FYP_Proposal_Waseem.pdf`.

## Current implementation snapshot

### Frontend

- React + Vite + Tailwind under `Student_buddy/frontend/`.
- Shared app shell, sidebar, top bar, dashboard and theme styles are in `src/components/layout/`, `src/pages/Dashboard.jsx`, and `src/index.css`.
- Ask AI (`src/pages/AskAI.jsx`) supports General AI and course-material modes, course/material selection, chat history, and source citations. The conversation has its own scroll viewport; auto-scroll must target that element (never call `scrollIntoView` on a bottom marker, which can move the entire page).
- Quiz generation (`src/pages/Quizzes/QuizzesList.jsx`) asks whether to start the new quiz; saved quizzes can be deleted.
- Syllabus (`src/pages/Syllabus.jsx`) uses the student's courses and saves through `src/api/syllabus.js`.
- Materials (`src/pages/Materials/MaterialsList.jsx`) previews newly uploaded PDFs in-app. Older uploads without a stored original PDF show extracted text and need re-upload for a PDF preview.
- `StudyPlanner.jsx` and some revision/progress/notification screens still contain demo/mock data; they were removed from primary navigation, not implemented as live features.
- Theme supports light, dark, and system preferences. Ask AI includes dark-mode overrides in `src/index.css`.

### Backend

- Express + Mongoose under `Student_buddy/backend/`; routes are mounted under `/api` in `server.js`.
- `src/services/gemini.js` provides Gemini generation/embedding. Check `.env.example` and the actual configured model/key before diagnosing live AI failures. Never print or copy secrets from `.env`.
- RAG is in `src/controllers/ragController.js`: course ownership checks, optional material filtering, vector search with text fallback, general mode, answer-grounding metadata, and citations restricted to cited source indices. Sources include filename/page/snippet.
- Uploaded PDFs are parsed and embedded by `src/controllers/materialController.js`. Original PDF bytes for new uploads are stored in `src/models/MaterialFile.js`; `/api/materials/:id/file` and `/text` are protected and owner-scoped.
- Quiz deletion is owner-scoped (`DELETE /api/quizzes/:id`). Syllabus upsert expects `{ course, topics }` at `POST /api/syllabus`.
- Security changes include request validation, owner-scoped queries, rate limits, security headers, CORS/body-size settings and upload checks. Mongoose uses query objects rather than raw SQL; keep request values validated and typed before using them in queries.

## Recent work and verification

- Updated shared navigation/layout and live-data dashboard; removed unfinished mock-feature links and the duplicate floating AI entry from the shell.
- Reworked Ask AI, quiz generation/delete UX, syllabus flow, and PDF preview.
- Fixed Ask AI viewport sizing: desktop conversation fills the available height; message scrolling is contained within the conversation. Smaller screens keep a usable page scroll and a separate chat scroll area.
- Added dark-theme Ask AI contrast styles.
- Frontend production build last succeeded with Vite. It emitted a non-blocking >500 kB JavaScript chunk warning.
- Backend syntax checks previously passed for changed files. No tests or live Gemini/database end-to-end checks have been run; do not claim them as verified.

## Known gaps / next useful checks

- Verify Ask AI manually at desktop and mobile widths, including switching courses and loading long history; verify light and dark themes.
- Exercise RAG/quiz flows against a configured Gemini key and MongoDB, then check that citations point to the actual PDF page and only appear when referenced in the answer.
- Evaluate retrieval relevance, source correctness, answer faithfulness, latency and cost, as the proposal specifies.
- Study planner, revision scheduler/history, week-topic tracking, notifications/reports and WhatsApp alerts remain future work unless the user explicitly reprioritizes them.
- Current upload/preview path is PDF-focused. Scanned-PDF OCR and PPTX support are not implemented.

## Working style for this project

- Keep the product UI restrained and consistent: clear hierarchy, moderate spacing, readable contrast, familiar controls, useful loading/empty/error states, keyboard support and responsive layouts.
- Preserve both light and dark theme readability when adding UI.
- For chat UIs, constrain nested flex children with `min-h-0` and scroll only the message viewport.
- Before finishing code changes, run a production build and relevant syntax checks. Run tests only when the user asks for tests.
