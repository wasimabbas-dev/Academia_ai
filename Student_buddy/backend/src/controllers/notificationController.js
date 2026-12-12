const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const Task = require('../models/Task');
const StudyPlan = require('../models/StudyPlan');
const RevisionRecord = require('../models/RevisionRecord');

async function seedDueNotifications(user) {
    const now = new Date();
    const soon = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const rows = [];
    const prefs = user.notificationPreferences || {};

    if (prefs.deadlines !== false) {
        const tasks = await Task.find({ user: user._id, status: 'pending', dueDate: { $lte: soon } }).populate('course', 'title').lean();
        for (const task of tasks) {
            const overdue = new Date(task.dueDate) < now;
            rows.push({
                user: user._id,
                sourceKey: `task:${task._id}:${overdue ? 'overdue' : 'due-soon'}`,
                type: 'deadline',
                title: overdue ? 'Task is overdue' : 'Deadline coming up',
                message: `${task.title}${task.course?.title ? ` · ${task.course.title}` : ''} is ${overdue ? 'past due' : 'due within 24 hours'}.`,
                link: '/tasks', dueAt: task.dueDate,
            });
        }
    }

    if (prefs.studySessions !== false) {
        const plans = await StudyPlan.find({ user: user._id, status: 'active', 'sessions.status': 'planned' })
            .populate('sessions.course', 'title').lean();
        for (const plan of plans) for (const session of plan.sessions || []) {
            const startsAt = new Date(session.startsAt);
            if (startsAt <= soon && startsAt >= new Date(now.getTime() - 24 * 60 * 60 * 1000) && session.status === 'planned') {
                rows.push({
                    user: user._id, sourceKey: `study:${session._id}:reminder`, type: 'study',
                    title: 'Study session coming up',
                    message: `${session.topic}${session.course?.title ? ` · ${session.course.title}` : ''} is scheduled within 24 hours.`,
                    link: '/study-planner', dueAt: startsAt,
                });
            }
        }
    }

    if (prefs.revisions !== false) {
        const dueRecords = await RevisionRecord.find({ user: user._id, nextReviewAt: { $lte: soon } }).sort({ nextReviewAt: 1 }).limit(50).populate('course', 'title').lean();
        for (const record of dueRecords) {
            rows.push({
                user: user._id, sourceKey: `revision:${record._id}:${new Date(record.nextReviewAt).toISOString().slice(0, 10)}`,
                type: 'revision', title: 'Topic ready for review',
                message: `${record.topic}${record.course?.title ? ` · ${record.course.title}` : ''} is ready for a short recall review.`,
                link: '/revision', dueAt: record.nextReviewAt,
            });
        }
    }

    if (rows.length) await Notification.bulkWrite(rows.map((item) => ({
        updateOne: { filter: { user: user._id, sourceKey: item.sourceKey }, update: { $setOnInsert: item }, upsert: true },
    })), { ordered: false });
}

exports.listNotifications = async (req, res, next) => {
    try {
        await seedDueNotifications(req.user);
        const items = await Notification.find({ user: req.user._id, dismissedAt: null }).sort({ readAt: 1, dueAt: -1, createdAt: -1 }).limit(100).lean();
        res.json({ items, unreadCount: items.filter((item) => !item.readAt).length });
    } catch (err) { next(err); }
};

exports.markRead = async (req, res, next) => {
    try {
        if (req.params.id !== 'all' && !mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid notification ID.' });
        const filter = req.params.id === 'all' ? { user: req.user._id, readAt: null, dismissedAt: null } : { _id: req.params.id, user: req.user._id, dismissedAt: null };
        const result = await Notification.updateMany(filter, { $set: { readAt: new Date() } });
        if (req.params.id !== 'all' && !result.matchedCount) return res.status(404).json({ message: 'Notification not found.' });
        res.json({ message: 'Notification marked as read.' });
    } catch (err) { next(err); }
};

exports.dismissNotification = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid notification ID.' });
        const item = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { $set: { dismissedAt: new Date(), readAt: new Date() } }, { new: true });
        if (!item) return res.status(404).json({ message: 'Notification not found.' });
        res.json({ message: 'Notification dismissed.' });
    } catch (err) { next(err); }
};
