require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { securityHeaders, createRateLimiter } = require('./src/middleware/security');
const connectDB = require('./src/config/db');
const authRoutes = require('./src/routes/auth'); // <-- This is the missing route!
const courseRoutes = require('./src/routes/course');
const quizRoutes = require('./src/routes/quiz');
const taskRoutes = require('./src/routes/task');
const syllabusRoutes = require('./src/routes/syllabus');
const dashboardRoutes = require('./src/routes/dashboard');
const materialRoutes = require('./src/routes/material');
const timetableRoutes = require('./src/routes/timetable');
const ragRoutes = require('./src/routes/rag');
const studyPlanRoutes = require('./src/routes/studyPlan');
const revisionRoutes = require('./src/routes/revision');
const notificationRoutes = require('./src/routes/notification');
const progressRoutes = require('./src/routes/progress');
const leaderboardRoutes = require('./src/routes/leaderboard');
const supportRoutes = require('./src/routes/support');
const adminRoutes = require('./src/routes/admin');
const auditSuccessfulChanges = require('./src/middleware/audit');

const app = express();
const PORT = process.env.PORT || 5000;

app.disable('x-powered-by');
app.use(securityHeaders);
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim()).filter(Boolean);
app.use(cors({ origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS.'));
}, credentials: false }));
app.use(express.json({ limit: '256kb' }));
app.use(express.urlencoded({ extended: false, limit: '64kb' }));
app.use('/api', createRateLimiter({ windowMs: 15 * 60 * 1000, limit: 300, bucket: 'api' }));
app.use('/api/auth', createRateLimiter({ windowMs: 15 * 60 * 1000, limit: 30, bucket: 'auth' }));
app.use('/api/rag/ask', createRateLimiter({ windowMs: 60 * 1000, limit: 12, bucket: 'rag' }));
app.use('/api/quizzes/generate', createRateLimiter({ windowMs: 60 * 1000, limit: 4, bucket: 'quiz-generation' }));
app.use(auditSuccessfulChanges);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Routes middleware
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/syllabus', syllabusRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/timetable', timetableRoutes);   // NEW
app.use('/api/rag', ragRoutes);               // NEW — RAG
app.use('/api/study-plans', studyPlanRoutes);
app.use('/api/revision', revisionRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/admin', adminRoutes);

// Global error handler (must follow routes)
app.use(require('./src/middleware/errorHandler'));

connectDB().then(() => {
    app.listen(PORT, () => console.log(`Server on ${PORT}`));
});
