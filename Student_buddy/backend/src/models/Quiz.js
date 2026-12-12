const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    questionText: { type: String, required: true },
    options: [{ type: String, required: true }], // Array of 4 choices
    correctAnswer: { type: String, required: true }, // The correct option text
    explanation: { type: String }, // Optional explanation for revision
    topic: { type: String, trim: true, maxlength: 200, default: '' },
});

const attemptSchema = new mongoose.Schema({
    answers: [{ type: String }],
    score: { type: Number, min: 0, max: 100, required: true },
    submittedAt: { type: Date, default: Date.now },
    questionResults: [{ topic: String, correct: Boolean }],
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
