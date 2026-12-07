const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const express = require('express');
const cors = require('cors');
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

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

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

connectDB().then(() => {
    app.listen(PORT, () => console.log(`Server on ${PORT}`));
});

// Global error handler (must be last, after all routes)
app.use(require('./src/middleware/errorHandler'));



