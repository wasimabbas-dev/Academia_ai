const mongoose = require('mongoose');
const Course = require('../models/Course');
const Syllabus = require('../models/Syllabus');
const Task = require('../models/Task');
const RevisionRecord = require('../models/RevisionRecord');
const StudyPlan = require('../models/StudyPlan');
const Notification = require('../models/Notification');
const { generateStudyPlanSuggestions } = require('../services/gemini');

function mondayOf(date) {
    const value = new Date(date);
    value.setUTCHours(0, 0, 0, 0);
    const day = (value.getUTCDay() + 6) % 7;
    value.setUTCDate(value.getUTCDate() - day);
    return value;
}

exports.listPlans = async (req, res, next) => {
    try {
        const plans = await StudyPlan.find({ user: req.user._id, status: 'active' })
            .sort({ weekOf: -1, createdAt: -1 }).limit(8).populate('sessions.course', 'title code').lean();
        res.json(plans);
    } catch (err) { next(err); }
};

exports.generatePlan = async (req, res, next) => {
    try {
        const maxSessions = Number(req.body.maxSessions ?? 5);
        if (!Number.isInteger(maxSessions) || maxSessions < 1 || maxSessions > 14) {
            return res.status(400).json({ message: 'Choose between 1 and 14 sessions.' });
        }
        const durationMinutes = Number(req.body.durationMinutes ?? 30);
        if (!Number.isInteger(durationMinutes) || durationMinutes < 10 || durationMinutes > 180) {
            return res.status(400).json({ message: 'Session length must be 10 to 180 minutes.' });
        }

        const [syllabi, tasks] = await Promise.all([
            Syllabus.find({ user: req.user._id }).populate('course', 'title code').lean(),
            Task.find({ user: req.user._id, status: 'pending', dueDate: { $gte: new Date(Date.now() - 86400000), $lte: new Date(Date.now() + 21 * 86400000) } })
                .populate('course', 'title').sort({ dueDate: 1 }).limit(30).lean(),
        ]);
        const allTopics = syllabi.flatMap((syllabus) => (syllabus.topics || [])
            .filter((topic) => !topic.isCompleted && syllabus.course)
            .map((topic) => ({ id: String(topic._id), courseId: syllabus.course._id, course: syllabus.course.title, title: topic.title })));
        allTopics.push(...tasks.filter((task) => task.course).map((task) => ({
            id: String(task._id), courseId: task.course._id, course: task.course.title,
            title: `Prepare for ${task.type}: ${task.title}`, confidence: 35, isTask: true, dueDate: task.dueDate,
        })));
        const exams = await Task.find({ user: req.user._id, type: 'exam', status: 'pending', dueDate: { $gte: new Date() } }).select('course dueDate').sort({ dueDate: 1 }).lean();
        const examByCourse = new Map();
        for (const exam of exams) if (!examByCourse.has(String(exam.course))) examByCourse.set(String(exam.course), exam.dueDate);
        const records = allTopics.length ? await RevisionRecord.find({ user: req.user._id, topicId: { $in: allTopics.map((topic) => topic.id) } }).lean() : [];
        const recordById = new Map(records.map((record) => [String(record.topicId), record]));
        allTopics.forEach((topic) => { topic.confidence = recordById.get(topic.id)?.confidence ?? 0; });

        const rulesDraft = () => allTopics
            .sort((a, b) => (a.confidence - b.confidence) || a.title.localeCompare(b.title))
            .slice(0, maxSessions)
            .map((topic) => ({ topicId: topic.id, focus: `Review ${topic.title}`, durationMinutes }));

        let suggestions = [];
        let generatedBy = 'ai';
        try {
            suggestions = await generateStudyPlanSuggestions({ topics: allTopics, tasks, maxSessions });
            if (!suggestions.length) throw new Error('No valid plan suggestions returned.');
        } catch (error) {
            suggestions = rulesDraft();
            generatedBy = 'rules';
        }

        const topicById = new Map(allTopics.map((topic) => [topic.id, topic]));
        const now = new Date();
        const chosen = suggestions.slice(0, maxSessions).flatMap((suggestion, index) => {
            const topic = topicById.get(String(suggestion.topicId));
            if (!topic) return [];
            const startsAt = new Date(now);
            startsAt.setUTCDate(startsAt.getUTCDate() + index + 1);
            startsAt.setUTCHours(13, 0, 0, 0);
            const examDate = examByCourse.get(String(topic.courseId));
            if (examDate && startsAt >= examDate) {
                const beforeExam = new Date(examDate.getTime() - 12 * 60 * 60 * 1000);
                startsAt.setTime(Math.max(Date.now(), beforeExam.getTime()));
            }
            if (topic.isTask && topic.dueDate && startsAt >= new Date(topic.dueDate)) startsAt.setTime(Math.max(Date.now(), new Date(topic.dueDate).getTime() - 12 * 60 * 60 * 1000));
            return [{
                course: topic.courseId,
                ...(topic.isTask ? { task: topic.id } : { topicId: topic.id }),
                topic: suggestion.focus || topic.title,
                startsAt,
                durationMinutes: suggestion.durationMinutes || durationMinutes,
                source: generatedBy,
            }];
        });

        if (!chosen.length) {
            return res.status(422).json({ message: 'Add some syllabus topics or upcoming tasks before generating a study plan.' });
        }
        const weekOf = mondayOf(now);
        await StudyPlan.updateMany({ user: req.user._id, status: 'active' }, { $set: { status: 'archived' } });
        const plan = await StudyPlan.create({
            user: req.user._id,
            title: `Study plan · week of ${weekOf.toISOString().slice(0, 10)}`,
            weekOf,
            generatedBy,
            sessions: chosen,
        });
        await plan.populate('sessions.course', 'title code');
        res.status(201).json({ plan, notice: generatedBy === 'rules' ? 'The AI planner was unavailable, so a transparent priority-based plan was created.' : undefined });
    } catch (err) { next(err); }
};

exports.updateSession = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id) || !mongoose.Types.ObjectId.isValid(req.params.sessionId)) {
            return res.status(400).json({ message: 'Invalid plan or session ID.' });
        }
        const { status, startsAt } = req.body;
        if (status !== undefined && !['planned', 'completed', 'skipped'].includes(status)) {
            return res.status(400).json({ message: 'Choose a valid study-session status.' });
        }
        const patch = {};
        if (status !== undefined) patch['sessions.$.status'] = status;
        if (startsAt !== undefined) {
            const parsed = new Date(startsAt);
            if (Number.isNaN(parsed.getTime()) || parsed.getTime() < Date.now() - 86400000) return res.status(400).json({ message: 'Choose a valid future session time.' });
            patch['sessions.$.startsAt'] = parsed;
        }
        if (!Object.keys(patch).length) return res.status(400).json({ message: 'Provide a session status or new time.' });
        const plan = await StudyPlan.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id, 'sessions._id': req.params.sessionId },
            { $set: patch }, { new: true, runValidators: true },
        ).populate('sessions.course', 'title code');
        if (!plan) return res.status(404).json({ message: 'Study session not found.' });
        if (['completed', 'skipped'].includes(status)) await Notification.updateOne({ user: req.user._id, sourceKey: `study:${req.params.sessionId}:reminder` }, { $set: { dismissedAt: new Date(), readAt: new Date() } });
        res.json(plan);
    } catch (err) { next(err); }
};

exports.deletePlan = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid plan ID.' });
        const plan = await StudyPlan.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!plan) return res.status(404).json({ message: 'Study plan not found.' });
        res.json({ message: 'Study plan deleted.' });
    } catch (err) { next(err); }
};
