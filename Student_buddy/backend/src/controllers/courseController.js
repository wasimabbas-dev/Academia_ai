const Course = require('../models/Course');
const mongoose = require('mongoose');
const Material = require('../models/Material');
const MaterialFile = require('../models/MaterialFile');
const Task = require('../models/Task');
const Quiz = require('../models/Quiz');
const Syllabus = require('../models/Syllabus');
const Timetable = require('../models/Timetable');
const Chat = require('../models/Chat');
const RevisionRecord = require('../models/RevisionRecord');
const StudyPlan = require('../models/StudyPlan');
const Notification = require('../models/Notification');

exports.createCourse = async (req, res, next) => {
    try {
        const { title, code = '', instructor = '' } = req.body;
        if (typeof title !== 'string' || !title.trim() || title.trim().length > 120 || typeof code !== 'string' || code.length > 40 || typeof instructor !== 'string' || instructor.length > 120) {
            return res.status(400).json({ message: 'Enter a course title up to 120 characters. Code and instructor must be text.' });
        }
        const course = await Course.create({ title: title.trim(), code: code.trim(), instructor: instructor.trim(), user: req.user._id });
        res.status(201).json(course);
    } catch (err) { next(err); }
};

exports.updateCourse = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid course ID.' });
        const patch = {};
        for (const key of ['title', 'code', 'instructor']) {
            if (req.body[key] === undefined) continue;
            if (typeof req.body[key] !== 'string') return res.status(400).json({ message: `${key} must be text.` });
            patch[key] = req.body[key].trim();
        }
        if (!Object.keys(patch).length) return res.status(400).json({ message: 'Provide at least one course field to update.' });
        if (!patch.title && Object.hasOwn(patch, 'title')) return res.status(400).json({ message: 'Course title cannot be empty.' });
        if (patch.title?.length > 120 || patch.code?.length > 40 || patch.instructor?.length > 120) return res.status(400).json({ message: 'One or more course fields are too long.' });
        const course = await Course.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { $set: patch }, { new: true, runValidators: true });
        if (!course) return res.status(404).json({ message: 'Course not found.' });
        res.json(course);
    } catch (err) { next(err); }
};

exports.deleteCourse = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid course ID.' });
        const course = await Course.findOne({ _id: req.params.id, user: req.user._id });
        if (!course) return res.status(404).json({ message: 'Course not found.' });
        const [materialIds, taskIds, quizIds, revisionIds, plans] = await Promise.all([
            Material.find({ user: req.user._id, course: course._id }).distinct('_id'),
            Task.find({ user: req.user._id, course: course._id }).distinct('_id'),
            Quiz.find({ user: req.user._id, course: course._id }).distinct('_id'),
            RevisionRecord.find({ user: req.user._id, course: course._id }).distinct('_id'),
            StudyPlan.find({ user: req.user._id, 'sessions.course': course._id }).select('sessions._id').lean(),
        ]);
        const notificationFilters = [];
        for (const id of taskIds) {
            notificationFilters.push({ sourceKey: `task:${id}:due-soon` }, { sourceKey: `task:${id}:overdue` });
        }
        for (const id of quizIds) notificationFilters.push({ sourceKey: `quiz:${id}:ready` });
        for (const id of revisionIds) notificationFilters.push({ sourceKey: { $regex: `^revision:${id}:` } });
        for (const plan of plans) for (const session of plan.sessions || []) notificationFilters.push({ sourceKey: `study:${session._id}:reminder` });
        await Promise.all([
            MaterialFile.deleteMany({ user: req.user._id, material: { $in: materialIds } }),
            Material.deleteMany({ user: req.user._id, course: course._id }),
            Task.deleteMany({ user: req.user._id, course: course._id }),
            Quiz.deleteMany({ user: req.user._id, course: course._id }),
            Syllabus.deleteMany({ user: req.user._id, course: course._id }),
            Timetable.deleteMany({ user: req.user._id, course: course._id }),
            Chat.deleteMany({ user: req.user._id, course: course._id }),
            RevisionRecord.deleteMany({ user: req.user._id, course: course._id }),
            StudyPlan.updateMany({ user: req.user._id }, { $pull: { sessions: { course: course._id } } }),
            ...(notificationFilters.length ? [Notification.deleteMany({ user: req.user._id, $or: notificationFilters })] : []),
        ]);
        await course.deleteOne();
        res.json({ message: 'Course and its associated student records were deleted.' });
    } catch (err) { next(err); }
};

exports.getCourses = async (req, res) => {
    try {
        const courses = await Course.find({ user: req.user._id });
        res.json(courses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
