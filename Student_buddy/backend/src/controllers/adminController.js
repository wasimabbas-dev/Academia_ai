const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const Task = require('../models/Task');
const Material = require('../models/Material');
const Quiz = require('../models/Quiz');
const SupportIssue = require('../models/SupportIssue');
const AuditLog = require('../models/AuditLog');

exports.listAuditLogs = async (req, res, next) => {
    try {
        const page = Math.max(1, Math.min(100000, Number.parseInt(req.query.page, 10) || 1));
        const limit = 50;
        const [items, total] = await Promise.all([
            AuditLog.find().sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).select('actorId action outcome statusCode createdAt').lean(),
            AuditLog.countDocuments(),
        ]);
        res.json({ items, page, limit, total, pages: Math.ceil(total / limit) });
    } catch (err) { next(err); }
};

exports.getOverview = async (req, res, next) => {
    try {
        const [users, activeUsers, courses, tasks, materials, quizzes, openIssues, recentUsers] = await Promise.all([
            User.countDocuments(), User.countDocuments({ status: { $ne: 'suspended' } }), Course.countDocuments(), Task.countDocuments(),
            Material.countDocuments(), Quiz.countDocuments(), SupportIssue.countDocuments({ status: { $in: ['open', 'in-progress'] } }),
            User.find().select('name email role status createdAt').sort({ createdAt: -1 }).limit(8).lean(),
        ]);
        res.json({ users, activeUsers, courses, tasks, materials, quizzes, openIssues, recentUsers });
    } catch (err) { next(err); }
};

exports.listUsers = async (req, res, next) => {
    try {
        const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
        const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const filter = escaped ? { $or: [{ name: { $regex: escaped, $options: 'i' } }, { email: { $regex: escaped, $options: 'i' } }] } : {};
        const users = await User.find(filter).select('name email role status university program createdAt').sort({ createdAt: -1 }).limit(100).lean();
        res.json(users.map((user) => ({ ...user, role: user.role || 'student', status: user.status || 'active' })));
    } catch (err) { next(err); }
};

exports.setUserStatus = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid user ID.' });
        const { status } = req.body;
        if (!['active', 'suspended'].includes(status)) return res.status(400).json({ message: 'Choose active or suspended.' });
        if (String(req.params.id) === String(req.user._id) && status === 'suspended') return res.status(400).json({ message: 'You cannot suspend your own administrator account.' });
        const target = await User.findById(req.params.id);
        if (!target) return res.status(404).json({ message: 'User not found.' });
        if (target.role === 'admin' && status === 'suspended') {
            const activeAdmins = await User.countDocuments({ role: 'admin', status: 'active' });
            if (activeAdmins <= 1) return res.status(409).json({ message: 'The last active administrator cannot be suspended.' });
        }
        target.status = status;
        if (status === 'suspended') target.tokenVersion = (target.tokenVersion || 0) + 1;
        await target.save();
        res.json({ id: target._id, name: target.name, email: target.email, role: target.role, status: target.status });
    } catch (err) { next(err); }
};
