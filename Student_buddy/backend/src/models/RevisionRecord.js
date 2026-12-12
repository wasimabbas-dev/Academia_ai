const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    grade: { type: String, enum: ['again', 'hard', 'good', 'easy'], required: true },
    reviewedAt: { type: Date, default: Date.now },
    score: { type: Number, min: 0, max: 100 },
}, { _id: false });

const revisionRecordSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    topicId: { type: mongoose.Schema.Types.ObjectId, required: true },
    topic: { type: String, required: true, trim: true, maxlength: 200 },
    confidence: { type: Number, min: 0, max: 100, default: 0 },
    lastQuizScore: { type: Number, min: 0, max: 100 },
    quizAttempts: { type: Number, default: 0 },
    lastReviewedAt: { type: Date },
    nextReviewAt: { type: Date, default: Date.now },
    intervalDays: { type: Number, min: 0, default: 0 },
    reviewCount: { type: Number, default: 0 },
    history: { type: [reviewSchema], default: [] },
}, { timestamps: true });

revisionRecordSchema.index({ user: 1, course: 1, topicId: 1 }, { unique: true });
revisionRecordSchema.index({ user: 1, nextReviewAt: 1 });
module.exports = mongoose.model('RevisionRecord', revisionRecordSchema);
