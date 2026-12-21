const mongoose = require('mongoose');
const Course = require('../models/Course');
const Syllabus = require('../models/Syllabus');
const RevisionRecord = require('../models/RevisionRecord');
const Notification = require('../models/Notification');
const Task = require('../models/Task');
const { getIntervalDays, clampBeforeExam } = require('../lib/quizScoring');

async function avoidExamDay(userId, courseId, proposed) {
    const exam = await Task.findOne({ user: userId, course: courseId, type: 'exam', status: 'pending', dueDate: { $gte: new Date() } }).sort({ dueDate: 1 }).select('dueDate').lean();
    return clampBeforeExam(proposed, exam?.dueDate, new Date());
}

exports.listRevisions = async (req, res, next) => {
    try {
        const syllabi = await Syllabus.find({ user: req.user._id }).populate('course', 'title code').lean();
        const seedRows = syllabi.flatMap((syllabus) => (syllabus.topics || [])
            .filter((topic) => syllabus.course)
            .map((topic) => ({
                updateOne: {
                    filter: { user: req.user._id, course: syllabus.course._id, topicId: topic._id },
                    update: { $setOnInsert: { user: req.user._id, course: syllabus.course._id, topicId: topic._id, topic: topic.title, nextReviewAt: new Date() } },
                    upsert: true,
                },
            })));
        if (seedRows.length) await RevisionRecord.bulkWrite(seedRows, { ordered: false });
        const records = await RevisionRecord.find({ user: req.user._id }).populate('course', 'title code').sort({ nextReviewAt: 1, confidence: 1 }).lean();
        const now = Date.now();
        res.json(records.map((record) => ({
            ...record,
            isDue: new Date(record.nextReviewAt).getTime() <= now,
            isWeak: record.quizAttempts > 0 && record.confidence < 65,
            confidenceLabel: record.quizAttempts ? (record.confidence < 65 ? 'Needs practice' : record.confidence < 85 ? 'Building' : 'Confident') : 'Not assessed',
        })));
    } catch (err) { next(err); }
};

exports.reviewTopic = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid topic ID.' });
        const { grade } = req.body;
        if (!['again', 'hard', 'good', 'easy'].includes(grade)) return res.status(400).json({ message: 'Choose Again, Hard, Good, or Easy.' });
        const record = await RevisionRecord.findOne({ _id: req.params.id, user: req.user._id });
        if (!record) return res.status(404).json({ message: 'Revision topic not found.' });
        const interval = getIntervalDays(grade, record.intervalDays || 1);
        const confidenceDelta = { again: -12, hard: 2, good: 8, easy: 14 }[grade];
        const now = new Date();
        record.lastReviewedAt = now;
        record.intervalDays = Math.min(interval, 60);
        record.nextReviewAt = await avoidExamDay(req.user._id, record.course, new Date(now.getTime() + record.intervalDays * 86400000));
        record.reviewCount += 1;
        record.confidence = Math.max(0, Math.min(100, record.confidence + confidenceDelta));
        record.history.push({ grade, reviewedAt: now });
        if (record.history.length > 50) record.history = record.history.slice(-50);
        await record.save();
        await Notification.updateMany({ user: req.user._id, sourceKey: { $regex: `^revision:${record._id}:` } }, { $set: { dismissedAt: now, readAt: now } });
        await record.populate('course', 'title code');
        res.json({ ...record.toObject(), isDue: false, isWeak: record.quizAttempts > 0 && record.confidence < 65 });
    } catch (err) { next(err); }
};

exports.syncSyllabusTopic = async ({ userId, courseId, topicId, topic, score }) => {
    if (!topicId || !mongoose.Types.ObjectId.isValid(topicId)) return;
    const course = await Course.exists({ _id: courseId, user: userId });
    if (!course) return;
    const record = await RevisionRecord.findOneAndUpdate(
        { user: userId, course: courseId, topicId },
        { $setOnInsert: { user: userId, course: courseId, topicId, topic, nextReviewAt: new Date() } },
        { new: true, upsert: true, runValidators: true },
    );
    record.confidence = record.quizAttempts ? Math.round(record.confidence * 0.65 + score * 0.35) : score;
    record.lastQuizScore = score;
    record.quizAttempts += 1;
    const days = score < 50 ? 1 : score < 65 ? 2 : score < 80 ? 4 : 7;
    record.intervalDays = days;
    record.nextReviewAt = await avoidExamDay(userId, courseId, new Date(Date.now() + days * 86400000));
    await record.save();
};
