const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    topicId: { type: mongoose.Schema.Types.ObjectId },
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
    topic: { type: String, required: true, trim: true, maxlength: 200 },
    startsAt: { type: Date, required: true },
    durationMinutes: { type: Number, required: true, min: 10, max: 180, default: 30 },
    status: { type: String, enum: ['planned', 'completed', 'skipped'], default: 'planned' },
    source: { type: String, enum: ['ai', 'rules', 'manual'], default: 'rules' },
}, { timestamps: true });

const studyPlanSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120, default: 'Weekly study plan' },
    weekOf: { type: Date, required: true },
    status: { type: String, enum: ['active', 'archived'], default: 'active' },
    generatedBy: { type: String, enum: ['ai', 'rules', 'manual'], default: 'rules' },
    sessions: [sessionSchema],
}, { timestamps: true });

studyPlanSchema.index({ user: 1, weekOf: -1 });
module.exports = mongoose.model('StudyPlan', studyPlanSchema);
