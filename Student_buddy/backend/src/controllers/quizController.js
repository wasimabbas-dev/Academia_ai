const Quiz = require('../models/Quiz');
const Material = require('../models/Material');
const Course = require('../models/Course');
const Syllabus = require('../models/Syllabus');
const { generateQuizQuestions } = require('../services/gemini');
const { syncSyllabusTopic } = require('./revisionController');
const Notification = require('../models/Notification');
const mongoose = require('mongoose');

// Create a new quiz (usually AI-generated later, but manual for now)
exports.createQuiz = async (req, res, next) => {
    try {
        const { title, course: courseId, questions = [] } = req.body;
        if (typeof title !== 'string' || !title.trim() || title.trim().length > 120 || !requireObjectId(courseId)) {
            return res.status(400).json({ message: 'A title (up to 120 characters) and course are required.' });
        }
        if (!Array.isArray(questions) || questions.length > 20) {
            return res.status(400).json({ message: 'A quiz may contain up to 20 questions.' });
        }
        const course = await Course.findOne({ _id: courseId, user: req.user._id });
        if (!course) return res.status(404).json({ message: 'Course not found' });
        for (const question of questions) {
            if (!question || typeof question !== 'object' || typeof question.questionText !== 'string' || !question.questionText.trim() || question.questionText.length > 600 || !Array.isArray(question.options) || question.options.length !== 4 || question.options.some((option) => typeof option !== 'string' || !option.trim() || option.length > 300) || !question.options.includes(question.correctAnswer)) {
                return res.status(400).json({ message: 'Each quiz question needs text, four options, and a valid correct answer.' });
            }
        }
        const safeQuestions = questions.map((question) => ({
            questionText: question.questionText.trim(),
            options: question.options.map((option) => String(option).trim()),
            correctAnswer: question.correctAnswer,
            explanation: typeof question.explanation === 'string' ? question.explanation.trim().slice(0, 1200) : '',
            topic: typeof question.topic === 'string' ? question.topic.trim().slice(0, 200) : '',
        }));
        if (safeQuestions.some((question) => new Set(question.options.map((option) => option.toLowerCase())).size !== 4 || !question.options.includes(question.correctAnswer))) {
            return res.status(400).json({ message: 'Question options must be unique and include the correct answer.' });
        }
        const quiz = await Quiz.create({
            title: title.trim(),
            user: req.user._id,
            course: course._id,
            questions: safeQuestions,
            status: safeQuestions.length ? 'ready' : 'generating',
        });
        const safeQuiz = quiz.toObject();
        safeQuiz.questions = safeQuiz.questions.map(({ _id, questionText, options, explanation, topic }) => ({ _id, questionText, options, explanation, topic }));
        res.status(201).json(safeQuiz);
    } catch (err) { next(err); }
};

// Get all quizzes for the logged-in user
exports.getQuizzes = async (req, res) => {
    try {
        const quizzes = await Quiz.find({ user: req.user._id }).populate('course', 'title code').lean();
        for (const quiz of quizzes) {
            quiz.questions = (quiz.questions || []).map(({ _id, questionText, options, explanation, topic }) => ({ _id, questionText, options, explanation, topic }));
            delete quiz.userAnswers;
        }
        res.json(quizzes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Submit a quiz (calculate score)
exports.submitQuiz = async (req, res, next) => {
    try {
        if (!requireObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid quiz ID.' });
        const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id });
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        if (!quiz.questions.length) {
            return res.status(400).json({ message: 'Quiz has no questions' });
        }

        // req.body.answers is an array of strings matching the question order
        if (!['ready', 'completed'].includes(quiz.status)) return res.status(409).json({ message: 'This quiz is not ready to submit.' });
        const userAnswers = req.body.answers;
        if (!Array.isArray(userAnswers) || userAnswers.length !== quiz.questions.length || userAnswers.some((answer, index) => typeof answer !== 'string' || !quiz.questions[index].options.includes(answer))) {
            return res.status(400).json({ message: 'Submit one valid option for every question.' });
        }
        const questionResults = quiz.questions.map((question, index) => ({ topic: question.topic || '', correct: userAnswers[index] === question.correctAnswer }));
        const correctCount = questionResults.filter((result) => result.correct).length;

        // Calculate percentage score
        quiz.score = Math.round((correctCount / quiz.questions.length) * 100);
        quiz.status = 'completed';
        quiz.userAnswers = userAnswers;
        quiz.attempts.push({ answers: userAnswers, score: quiz.score, submittedAt: new Date(), questionResults });

        await quiz.save();
        await Notification.updateOne({ user: req.user._id, sourceKey: `quiz:${quiz._id}:ready` }, { $set: { dismissedAt: new Date(), readAt: new Date() } });
        const topicResults = new Map();
        quiz.questions.forEach((question, index) => {
            if (!question.topic) return;
            const key = question.topic.trim().toLowerCase();
            if (!topicResults.has(key)) topicResults.set(key, { title: question.topic.trim(), correct: 0, total: 0 });
            const result = topicResults.get(key); result.total += 1;
            if (userAnswers[index] === question.correctAnswer) result.correct += 1;
        });
        if (topicResults.size) {
            try {
                const syllabus = await Syllabus.findOne({ user: req.user._id, course: quiz.course }).lean();
                for (const result of topicResults.values()) {
                    const topic = (syllabus?.topics || []).find((item) => item.title.trim().toLowerCase() === result.title.toLowerCase());
                    if (topic) await syncSyllabusTopic({ userId: req.user._id, courseId: quiz.course, topicId: topic._id, topic: topic.title, score: Math.round(result.correct * 100 / result.total) });
                }
            } catch (revisionError) {
                console.warn('Quiz saved; revision metrics could not be updated:', revisionError.message);
            }
        }
        res.json({ message: 'Quiz submitted', score: quiz.score, quiz });
    } catch (err) { next(err); }
};

// Get quiz result by ID
exports.getQuizResult = async (req, res, next) => {
    try {
        if (!requireObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid quiz ID.' });
        const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id }).populate('course', 'title');
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
        if (quiz.status !== 'completed') return res.status(409).json({ message: 'Quiz results are available after you submit the quiz.' });

        res.json(quiz);
    } catch (err) { next(err); }
};

exports.deleteQuiz = async (req, res, next) => {
    try {
        if (!requireObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid quiz ID.' });
        const quiz = await Quiz.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!quiz) return res.status(404).json({ message: 'Quiz not found.' });
        await Notification.deleteOne({ user: req.user._id, sourceKey: `quiz:${quiz._id}:ready` });
        res.json({ message: 'Quiz deleted.' });
    } catch (err) { next(err); }
};

function requireObjectId(value) {
    return typeof value === 'string' && mongoose.Types.ObjectId.isValid(value);
}

// Generate AI quiz from course materials
exports.generateQuiz = async (req, res, next) => {
    try {
        const { courseId, numQuestions = 5 } = req.body;

        if (!courseId) {
            return res.status(400).json({ message: 'courseId is required' });
        }
        if (!requireObjectId(courseId)) return res.status(400).json({ message: 'Invalid course ID.' });
        const course = await Course.findOne({ _id: courseId, user: req.user._id });
        if (!course) return res.status(404).json({ message: 'Course not found' });

        const numQ = Number(numQuestions);
        if (!Number.isInteger(numQ) || numQ < 1 || numQ > 20) {
            return res.status(400).json({ message: 'numQuestions must be between 1 and 20' });
        }

        // Step A: Fetch materials for this course
        const [materials, syllabus] = await Promise.all([
            Material.find({ course: courseId, user: req.user._id }).select('extractedText chunks fileName'),
            Syllabus.findOne({ user: req.user._id, course: courseId }).lean(),
        ]);

        if (!materials || materials.length === 0) {
            return res.status(404).json({ message: 'No materials found for this course' });
        }

        // Combine all extracted text and chunks into context
        let contextText = '';
        const maxContextChars = 30000;
        for (const material of materials) {
            for (const chunk of material.chunks || []) {
                if (contextText.length >= maxContextChars) break;
                contextText += `\n--- ${material.fileName}${chunk.page ? `, page ${chunk.page}` : ''} ---\n${chunk.text}\n`;
            }
            if (contextText.length >= maxContextChars) break;
        }
        contextText = contextText.slice(0, maxContextChars);

        if (!contextText.trim()) {
            return res.status(400).json({ message: 'No text content found in materials' });
        }

        // Step B: Create quiz with status 'generating'
        const quiz = await Quiz.create({
            user: req.user._id,
            course: courseId,
            title: `${course.title} Quiz`,
            questions: [],
            status: 'generating',
        });

        try {
            // Step C: Call Gemini to generate questions
            const topics = (syllabus?.topics || []).slice(0, 60).map((topic) => topic.title);
            const questions = await generateQuizQuestions({ contextText, numQuestions: numQ, topics });

            // Step D: Save questions and update status to 'ready'
            quiz.questions = questions;
            quiz.status = 'ready';
            await quiz.save();
            try {
                await Notification.create({
                    user: req.user._id, sourceKey: `quiz:${quiz._id}:ready`, type: 'quiz',
                    title: 'Practice quiz is ready', message: `${quiz.title} is ready when you are.`,
                    link: '/quizzes', dueAt: new Date(),
                });
            } catch (notificationError) { console.warn('Quiz generated; notification could not be saved:', notificationError.message); }

            const safeQuiz = quiz.toObject();
            safeQuiz.questions = safeQuiz.questions.map(({ _id, questionText, options, explanation, topic }) => ({ _id, questionText, options, explanation, topic }));
            res.json({ message: 'Quiz generated successfully', quiz: safeQuiz });
        } catch (geminiErr) {
            // Update status to 'failed' on Gemini error
            quiz.status = 'failed';
            await quiz.save();
            console.error('Quiz generation failed:', geminiErr.message);
            res.status(geminiErr.statusCode || 502).json({ message: geminiErr.message || 'Quiz generation failed. Please try again.' });
        }
    } catch (err) {
        next(err);
    }
};
