const Quiz = require('../models/Quiz');
const Material = require('../models/Material');
const Course = require('../models/Course');
const Syllabus = require('../models/Syllabus');
const { generateQuizQuestions, gradeWrittenAnswers } = require('../services/gemini');
const { syncSyllabusTopic } = require('./revisionController');
const Notification = require('../models/Notification');
const mongoose = require('mongoose');
const { scoreObjectiveAnswer, calculateQuizScore } = require('../lib/quizScoring');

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
            const type = question?.questionType || 'mcq';
            const validMcq = type === 'mcq' && Array.isArray(question.options) && question.options.length === 4 && question.options.every((option) => typeof option === 'string' && option.trim() && option.length <= 300) && question.options.includes(question.correctAnswer);
            const validFill = type === 'fill_blank' && typeof question.correctAnswer === 'string' && question.correctAnswer.trim() && question.correctAnswer.length <= 200 && question.questionText.includes('___');
            const validWritten = type === 'written' && typeof question.rubric === 'string' && question.rubric.trim() && question.rubric.length <= 1200;
            if (!question || typeof question !== 'object' || typeof question.questionText !== 'string' || !question.questionText.trim() || question.questionText.length > 600 || !['mcq', 'fill_blank', 'written'].includes(type) || !(validMcq || validFill || validWritten)) {
                return res.status(400).json({ message: 'Each quiz question needs text, four options, and a valid correct answer.' });
            }
        }
        const safeQuestions = questions.map((question) => ({
            questionText: question.questionText.trim(),
            questionType: question.questionType || 'mcq',
            options: Array.isArray(question.options) ? question.options.map((option) => String(option).trim()) : [],
            correctAnswer: typeof question.correctAnswer === 'string' ? question.correctAnswer.trim() : '',
            acceptedAnswers: Array.isArray(question.acceptedAnswers) ? question.acceptedAnswers.slice(0, 3).map((answer) => String(answer).trim().slice(0, 200)) : [],
            rubric: typeof question.rubric === 'string' ? question.rubric.trim().slice(0, 1200) : '',
            explanation: typeof question.explanation === 'string' ? question.explanation.trim().slice(0, 1200) : '',
            topic: typeof question.topic === 'string' ? question.topic.trim().slice(0, 200) : '',
        }));
        if (safeQuestions.some((question) => question.questionType === 'mcq' && (new Set(question.options.map((option) => option.toLowerCase())).size !== 4 || !question.options.includes(question.correctAnswer)))) {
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
        safeQuiz.questions = safeQuiz.questions.map(({ _id, questionText, questionType, options, explanation, topic }) => ({ _id, questionText, questionType, options, explanation, topic }));
        res.status(201).json(safeQuiz);
    } catch (err) { next(err); }
};

// Get all quizzes for the logged-in user
exports.getQuizzes = async (req, res) => {
    try {
        const quizzes = await Quiz.find({ user: req.user._id }).populate('course', 'title code').lean();
        for (const quiz of quizzes) {
            quiz.questions = (quiz.questions || []).map(({ _id, questionText, questionType, options, explanation, topic }) => ({ _id, questionText, questionType, options, explanation, topic }));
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
        const submitted = req.body.answers;
        if (!Array.isArray(submitted) || submitted.length !== quiz.questions.length || submitted.some((answer) => typeof answer !== 'string' || answer.length > 2000)) {
            return res.status(400).json({ message: 'Submit one answer (up to 2,000 characters) for every question.' });
        }
        for (let i = 0; i < submitted.length; i += 1) {
            if (quiz.questions[i].questionType === 'mcq' && !quiz.questions[i].options.includes(submitted[i])) return res.status(400).json({ message: 'Choose one listed option for every multiple-choice question.' });
            if (!submitted[i].trim()) return res.status(400).json({ message: 'Answer every question before submitting.' });
        }
        const writtenIndexes = quiz.questions.map((q, i) => q.questionType === 'written' ? i : -1).filter((i) => i >= 0);
        let writtenGrades = [];
        if (writtenIndexes.length) {
            writtenGrades = await gradeWrittenAnswers(writtenIndexes.map((index) => ({ question: quiz.questions[index].questionText, rubric: quiz.questions[index].rubric, answer: submitted[index] })));
        }
        const writtenByIndex = new Map(writtenIndexes.map((index, position) => [index, writtenGrades[position]]));
        const questionResults = quiz.questions.map((question, index) => {
            let earned = scoreObjectiveAnswer(question, submitted[index]); let feedback = '';
            if (question.questionType === 'written') { earned = writtenByIndex.get(index)?.score || 0; feedback = writtenByIndex.get(index)?.feedback || ''; }
            return { topic: question.topic || '', correct: earned >= 70, earned, feedback };
        });
        const correctCount = questionResults.filter((result) => result.correct).length;

        // Calculate percentage score
        quiz.score = calculateQuizScore(questionResults);
        quiz.status = 'completed';
        quiz.userAnswers = submitted;
        quiz.attempts.push({ answers: submitted, score: quiz.score, submittedAt: new Date(), questionResults });

        await quiz.save();
        await Notification.updateOne({ user: req.user._id, sourceKey: `quiz:${quiz._id}:ready` }, { $set: { dismissedAt: new Date(), readAt: new Date() } });
        const topicResults = new Map();
        quiz.questions.forEach((question, index) => {
            if (!question.topic) return;
            const key = question.topic.trim().toLowerCase();
            if (!topicResults.has(key)) topicResults.set(key, { title: question.topic.trim(), correct: 0, total: 0 });
            const result = topicResults.get(key); result.total += 1;
            result.correct += questionResults[index].earned / 100;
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
        const { courseId, numQuestions = 5, topicId, questionTypes = ['mcq'] } = req.body;

        if (!courseId) {
            return res.status(400).json({ message: 'courseId is required' });
        }
        if (!requireObjectId(courseId)) return res.status(400).json({ message: 'Invalid course ID.' });
        if (!Array.isArray(questionTypes) || questionTypes.length < 1 || questionTypes.length > 3 || questionTypes.some((type) => !['mcq', 'fill_blank', 'written'].includes(type))) return res.status(400).json({ message: 'Choose one or more supported question types.' });
        const effectiveTypes = [...new Set(questionTypes)];
        const course = await Course.findOne({ _id: courseId, user: req.user._id });
        if (!course) return res.status(404).json({ message: 'Course not found' });

        const numQ = Number(numQuestions);
        if (!Number.isInteger(numQ) || numQ < 1 || numQ > 20) {
            return res.status(400).json({ message: 'numQuestions must be between 1 and 20' });
        }
        if (numQ < effectiveTypes.length) return res.status(400).json({ message: `Choose at least ${effectiveTypes.length} questions for the selected formats.` });

        // Step A: Fetch materials for this course
        const [materials, syllabus] = await Promise.all([
            Material.find({ course: courseId, user: req.user._id, localOnly: { $ne: true } }).select('extractedText chunks fileName'),
            Syllabus.findOne({ user: req.user._id, course: courseId }).lean(),
        ]);
        const selectedTopic = topicId ? (syllabus?.topics || []).find((topic) => String(topic._id) === String(topicId)) : null;
        if (topicId && !selectedTopic) return res.status(404).json({ message: 'Syllabus topic not found.' });

        if (!materials || materials.length === 0) {
            return res.status(404).json({ message: 'No materials available for AI quiz generation. Locally scanned materials are kept on the server.' });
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
            const topics = selectedTopic ? [selectedTopic.title] : (syllabus?.topics || []).slice(0, 60).map((topic) => topic.title);
            const questions = await generateQuizQuestions({ contextText, numQuestions: numQ, topics, questionTypes: effectiveTypes });
            if (selectedTopic) questions.forEach((question) => { question.topic = selectedTopic.title; });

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
            safeQuiz.questions = safeQuiz.questions.map(({ _id, questionText, questionType, options, explanation, topic }) => ({ _id, questionText, questionType, options, explanation, topic }));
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
