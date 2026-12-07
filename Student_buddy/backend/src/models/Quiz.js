const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    questionText: { type: String, required: true },
    options: [{ type: String, required: true }], // Array of 4 choices
    correctAnswer: { type: String, required: true }, // The correct option text
    explanation: { type: String } // Optional explanation for revision
});

const quizSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    title: { type: String, required: true },
    questions: [questionSchema],
    userAnswers: [{ type: String }], // Store user-selected answers per question
    score: { type: Number, default: 0 },
    status: { type: String, enum: ['generating', 'ready', 'completed', 'failed'], default: 'generating' }
}, { timestamps: true });

module.exports = mongoose.model('Quiz', quizSchema);