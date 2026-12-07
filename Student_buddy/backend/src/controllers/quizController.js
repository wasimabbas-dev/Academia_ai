const Quiz = require('../models/Quiz');
const Material = require('../models/Material');
const Course = require('../models/Course');
const { generateQuizQuestions } = require('../services/gemini');

// Create a new quiz (usually AI-generated later, but manual for now)
exports.createQuiz = async (req, res, next) => {
    try {
        if (!req.body.title || !req.body.course) {
            return res.status(400).json({ message: 'title and course are required' });
        }
        const course = await Course.findOne({ _id: req.body.course, user: req.user._id });
        if (!course) return res.status(404).json({ message: 'Course not found' });
        const questions = Array.isArray(req.body.questions) ? req.body.questions : [];
        const quiz = await Quiz.create({
            ...req.body,
            user: req.user._id,
            course: course._id,
            questions,
            status: questions.length ? 'ready' : 'generating',
        });
        res.status(201).json(quiz);
    } catch (err) { next(err); }
};

// Get all quizzes for the logged-in user
exports.getQuizzes = async (req, res) => {
    try {
        const quizzes = await Quiz.find({ user: req.user._id }).populate('course', 'title code');
        res.json(quizzes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Submit a quiz (calculate score)
exports.submitQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id });
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        if (!quiz.questions.length) {
            return res.status(400).json({ message: 'Quiz has no questions' });
        }

        // req.body.answers is an array of strings matching the question order
        const userAnswers = req.body.answers;
        let correctCount = 0;

        quiz.questions.forEach((q, index) => {
            if (userAnswers[index] === q.correctAnswer) {
                correctCount++;
            }
        });

        // Calculate percentage score
        quiz.score = Math.round((correctCount / quiz.questions.length) * 100);
        quiz.status = 'completed';
        quiz.userAnswers = userAnswers;

        await quiz.save();
        res.json({ message: 'Quiz submitted', score: quiz.score, quiz });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get quiz result by ID
exports.getQuizResult = async (req, res) => {
    try {
        const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id }).populate('course', 'title');
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        res.json(quiz);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Generate AI quiz from course materials
exports.generateQuiz = async (req, res, next) => {
    try {
        const { courseId, numQuestions = 5 } = req.body;

        if (!courseId) {
            return res.status(400).json({ message: 'courseId is required' });
        }
        const course = await Course.findOne({ _id: courseId, user: req.user._id });
        if (!course) return res.status(404).json({ message: 'Course not found' });

        const numQ = parseInt(numQuestions, 10);
        if (!numQ || numQ < 1 || numQ > 20) {
            return res.status(400).json({ message: 'numQuestions must be between 1 and 20' });
        }

        // Step A: Fetch materials for this course
        const materials = await Material.find({ course: courseId, user: req.user._id })
            .select('extractedText chunks fileName');

        if (!materials || materials.length === 0) {
            return res.status(404).json({ message: 'No materials found for this course' });
        }

        // Combine all extracted text and chunks into context
        let contextText = '';
        for (const material of materials) {
            if (material.extractedText) {
                contextText += `\n--- ${material.fileName} ---\n${material.extractedText}\n`;
            }
            if (material.chunks && material.chunks.length) {
                for (const chunk of material.chunks) {
                    contextText += `\n[chunk] ${chunk.text}\n`;
                }
            }
        }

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
            const questions = await generateQuizQuestions({ contextText, numQuestions: numQ });

            // Step D: Save questions and update status to 'ready'
            quiz.questions = questions;
            quiz.status = 'ready';
            await quiz.save();

            res.json({ message: 'Quiz generated successfully', quiz });
        } catch (geminiErr) {
            // Update status to 'failed' on Gemini error
            quiz.status = 'failed';
            await quiz.save();
            console.error('❌ Quiz generation failed:', geminiErr.message);
            res.status(500).json({ message: 'Quiz generation failed', error: geminiErr.message });
        }
    } catch (err) {
        next(err);
    }
};