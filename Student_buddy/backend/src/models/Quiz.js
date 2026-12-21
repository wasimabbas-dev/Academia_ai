const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    questionText: { type: String, required: true },
    questionType: { type: String, enum: ['mcq', 'fill_blank', 'written'], default: 'mcq' },
    options: [{ type: String }],
    correctAnswer: { type: String, default: '' },
    acceptedAnswers: [{ type: String }],
    rubric: { type: String, maxlength: 1200, default: '' },
    explanation: { type: String }, // Optional explanation for revision
    topic: { type: String, trim: true, maxlength: 200, default: '' },
});

const attemptSchema = new mongoose.Schema({
    answers: [{ type: String }],
    score: { type: Number, min: 0, max: 100, required: true },
    submittedAt: { type: Date, default: Date.now },
    questionResults: [{ topic: String, correct: Boolean, earned: { type: Number, min: 0, max: 100 }, feedback: { type: String, maxlength: 500 } }],
}, { _id: false });

const quizSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    title: { type: String, required: true },
    questions: [questionSchema],
    userAnswers: [{ type: String }], // Store user-selected answers per question
    score: { type: Number, default: 0 },
    attempts: { type: [attemptSchema], default: [] },
    status: { type: String, enum: ['generating', 'ready', 'completed', 'failed'], default: 'generating' }
}, { timestamps: true });

module.exports = mongoose.model('Quiz', quizSchema);
