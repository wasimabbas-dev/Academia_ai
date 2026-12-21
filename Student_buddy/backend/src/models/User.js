const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    tokenVersion: { type: Number, default: 0 },
    passwordResetTokenHash: { type: String, select: false, default: undefined },
    passwordResetExpiresAt: { type: Date, select: false, default: undefined },
    studentId: { type: String, trim: true, maxlength: 40, default: '' },
    university: { type: String, trim: true, maxlength: 120, default: '' },
    program: { type: String, trim: true, maxlength: 120, default: '' },
    bio: { type: String, trim: true, maxlength: 500, default: '' },
    avatar: { type: String, maxlength: 200000, default: '' },
    leaderboardOptIn: { type: Boolean, default: false },
    notificationPreferences: {
        deadlines: { type: Boolean, default: true },
        studySessions: { type: Boolean, default: true },
        revisions: { type: Boolean, default: true },
    },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
