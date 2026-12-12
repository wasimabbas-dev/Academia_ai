const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sourceKey: { type: String, required: true, maxlength: 180 },
    type: { type: String, enum: ['deadline', 'study', 'revision', 'quiz', 'system'], required: true },
    title: { type: String, required: true, maxlength: 140 },
    message: { type: String, required: true, maxlength: 400 },
    link: { type: String, default: '/notifications', maxlength: 180 },
    dueAt: { type: Date, default: Date.now },
    readAt: { type: Date, default: null },
    dismissedAt: { type: Date, default: null },
}, { timestamps: true });

notificationSchema.index({ user: 1, sourceKey: 1 }, { unique: true });
notificationSchema.index({ user: 1, readAt: 1, dueAt: -1 });
module.exports = mongoose.model('Notification', notificationSchema);
