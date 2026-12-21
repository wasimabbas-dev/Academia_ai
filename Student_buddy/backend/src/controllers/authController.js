const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');
const Course = require('../models/Course');
const Task = require('../models/Task');
const Quiz = require('../models/Quiz');
const Material = require('../models/Material');
const MaterialFile = require('../models/MaterialFile');
const Timetable = require('../models/Timetable');
const Syllabus = require('../models/Syllabus');
const Chat = require('../models/Chat');
const StudyPlan = require('../models/StudyPlan');
const RevisionRecord = require('../models/RevisionRecord');
const Notification = require('../models/Notification');
const SupportIssue = require('../models/SupportIssue');
const crypto = require('crypto');
const { isEmailConfigured, sendPasswordResetEmail } = require('../services/emailService');

const signToken = (user) =>
    jwt.sign({ id: user._id, tokenVersion: user.tokenVersion || 0 }, process.env.JWT_SECRET, { expiresIn: '7d' });

const publicUser = (user) => ({
    id: user._id, name: user.name, email: user.email, role: user.role,
    studentId: user.studentId || '', university: user.university || '', program: user.program || '',
    bio: user.bio || '', avatar: user.avatar || '', leaderboardOptIn: Boolean(user.leaderboardOptIn),
    notificationPreferences: user.notificationPreferences || {},
});

const requireDb = (res) => {
    const state = mongoose.connection.readyState;
    const stateMap = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
    const stateName = stateMap[state] || 'unknown';

    if (state !== 1) {
        let message = 'Database unavailable. ';
        if (state === 2) {
            message += 'MongoDB is still connecting. Please wait a moment and try again.';
        } else if (state === 0) {
            message += 'MongoDB is not connected. Check your Atlas connection string, IP whitelist, and network.';
        } else {
            message += `Current state: ${stateName}.`;
        }
        return res.status(503).json({ message });
    }
    return true;
};

exports.register = async (req, res, next) => {
    try {
        if (!requireDb(res)) return;
        const { name, email, password } = req.body;
        if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string')
            return res.status(400).json({ message: 'Enter your name, email, and password.' });
        const cleanName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();
        if (cleanName.length < 2 || cleanName.length > 80) return res.status(400).json({ message: 'Name must be between 2 and 80 characters.' });
        if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return res.status(400).json({ message: 'Enter a valid email address.' });
        if (password.length < 8 || password.length > 128) return res.status(400).json({ message: 'Password must be between 8 and 128 characters.' });

        const exists = await User.findOne({ email: normalizedEmail });
        if (exists) return res.status(409).json({ message: 'Email already used' });

        const hashed = await bcrypt.hash(password, 10);
        const user = await User.create({ name: cleanName, email: normalizedEmail, password: hashed });

        res.status(201).json({
            token: signToken(user),
            user: publicUser(user),
        });
    } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
    try {
        if (!requireDb(res)) return;
        const { email, password } = req.body;
        if (typeof email !== 'string' || typeof password !== 'string' || email.length > 254 || password.length > 128) {
            return res.status(400).json({ message: 'Enter a valid email and password.' });
        }
        const normalizedEmail = email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || password.length < 6) return res.status(400).json({ message: 'Invalid credentials' });
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) return res.status(400).json({ message: 'Invalid credentials' });
        if (user.status === 'suspended') return res.status(403).json({ message: 'This account is suspended. Contact support for help.' });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ message: 'Invalid credentials' });

        res.json({
            token: signToken(user),
            user: publicUser(user),
        });
    } catch (err) { next(err); }
};

exports.requestPasswordReset = async (req, res, next) => {
    try {
        if (!isEmailConfigured()) return res.status(503).json({ message: 'Password reset email is not configured yet. Contact the project administrator.' });
        if (!requireDb(res)) return;
        const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
        if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' });
        const user = await User.findOne({ email });
        if (!user || user.status === 'suspended') return res.json({ message: 'If an active account uses that email, a reset link will be sent.' });

        const token = crypto.randomBytes(32).toString('hex');
        user.passwordResetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
        user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
        await user.save();
        const frontendUrl = (process.env.FRONTEND_URL || process.env.CORS_ORIGIN || 'http://localhost:5173').split(',')[0].trim().replace(/\/$/, '');
        const resetUrl = `${frontendUrl}/forgot-password?token=${encodeURIComponent(token)}`;
        try {
            await sendPasswordResetEmail({ to: user.email, resetUrl });
        } catch (mailError) {
            await User.updateOne({ _id: user._id }, { $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 } });
            console.error('Password reset email could not be sent.');
            const authFailure = mailError?.code === 'EAUTH' || mailError?.responseCode === 535;
            return res.status(503).json({ message: authFailure
                ? 'Gmail rejected the SMTP login. Use a Google App Password and check SMTP_USER.'
                : 'The reset email could not be sent. Check the SMTP host and port, then try again.' });
        }
        res.json({ message: 'If an active account uses that email, a reset link will be sent.' });
    } catch (err) { next(err); }
};

exports.resetPassword = async (req, res, next) => {
    try {
        if (!requireDb(res)) return;
        const { token, newPassword } = req.body;
        if (typeof token !== 'string' || !/^[a-f\d]{64}$/i.test(token) || typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 128) {
            return res.status(400).json({ message: 'Reset link or new password is invalid.' });
        }
        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
        const passwordHash = await bcrypt.hash(newPassword, 10);
        const user = await User.findOneAndUpdate({
            passwordResetTokenHash: tokenHash,
            passwordResetExpiresAt: { $gt: new Date() },
            status: 'active',
        }, {
            $set: { password: passwordHash },
            $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 },
            $inc: { tokenVersion: 1 },
        }, { new: true, runValidators: true });
        if (!user) return res.status(400).json({ message: 'This reset link is invalid or has expired. Request a new one.' });
        res.json({ message: 'Password reset successfully. Sign in with your new password.' });
    } catch (err) { next(err); }
};

exports.updateProfile = async (req, res, next) => {
    try {
        const { name, email } = req.body;
        if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) return res.status(400).json({ message: 'Name must be between 2 and 80 characters.' });
        if (typeof email !== 'string' || email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return res.status(400).json({ message: 'Enter a valid email address.' });
        const normalizedEmail = email.trim().toLowerCase();
        const emailInUse = await User.findOne({ email: normalizedEmail, _id: { $ne: req.user._id } });
        if (emailInUse) return res.status(409).json({ message: 'Email is already used' });
        req.user.name = name.trim();
        req.user.email = normalizedEmail;
        const stringFields = { studentId: 40, university: 120, program: 120, bio: 500 };
        for (const [field, max] of Object.entries(stringFields)) {
            if (req.body[field] === undefined) continue;
            if (typeof req.body[field] !== 'string' || req.body[field].trim().length > max) return res.status(400).json({ message: `${field} must be text no longer than ${max} characters.` });
            req.user[field] = req.body[field].trim();
        }
        if (req.body.avatar !== undefined) {
            const avatar = req.body.avatar;
            const validAvatar = typeof avatar === 'string' && avatar.length <= 200000 && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(avatar);
            if (avatar !== '' && !validAvatar) return res.status(400).json({ message: 'Profile image must be a small PNG, JPEG, or WebP image.' });
            req.user.avatar = avatar;
        }
        if (req.body.leaderboardOptIn !== undefined) {
            if (typeof req.body.leaderboardOptIn !== 'boolean') return res.status(400).json({ message: 'Leaderboard consent must be true or false.' });
            req.user.leaderboardOptIn = req.body.leaderboardOptIn;
        }
        if (req.body.notificationPreferences !== undefined) {
            const preferences = req.body.notificationPreferences;
            if (!preferences || typeof preferences !== 'object' || Array.isArray(preferences)) return res.status(400).json({ message: 'Notification preferences are invalid.' });
            req.user.notificationPreferences = req.user.notificationPreferences || { deadlines: true, studySessions: true, revisions: true };
            for (const field of ['deadlines', 'studySessions', 'revisions']) {
                if (preferences[field] !== undefined && typeof preferences[field] !== 'boolean') return res.status(400).json({ message: 'Notification preferences must be true or false.' });
                if (preferences[field] !== undefined) req.user.notificationPreferences[field] = preferences[field];
            }
        }
        await req.user.save();
        res.json({ user: publicUser(req.user) });
    } catch (err) { next(err); }
};

exports.changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: 'Current and new passwords are required' });
        }
        if (typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 128) {
            return res.status(400).json({ message: 'New password must be between 8 and 128 characters.' });
        }
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (!await bcrypt.compare(currentPassword, user.password)) {
            return res.status(400).json({ message: 'Current password is incorrect' });
        }
        user.password = await bcrypt.hash(newPassword, 10);
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        await user.save();
        res.json({ message: 'Password changed successfully' });
    } catch (err) { next(err); }
};

exports.deleteAccount = async (req, res, next) => {
    try {
        if (typeof req.body.password !== 'string' || !req.body.password) return res.status(400).json({ message: 'Enter your password to confirm account deletion.' });
        const user = await User.findById(req.user._id);
        if (!user || !await bcrypt.compare(req.body.password, user.password)) return res.status(401).json({ message: 'Password is incorrect.' });
        const userId = user._id;
        await Promise.all([
            Course.deleteMany({ user: userId }), Task.deleteMany({ user: userId }), Quiz.deleteMany({ user: userId }),
            Material.deleteMany({ user: userId }), MaterialFile.deleteMany({ user: userId }), Timetable.deleteMany({ user: userId }),
            Syllabus.deleteMany({ user: userId }), Chat.deleteMany({ user: userId }), StudyPlan.deleteMany({ user: userId }),
            RevisionRecord.deleteMany({ user: userId }), Notification.deleteMany({ user: userId }), SupportIssue.deleteMany({ user: userId }),
        ]);
        await user.deleteOne();
        res.json({ message: 'Your account and associated academic data were deleted.' });
    } catch (err) { next(err); }
};
