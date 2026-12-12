const Task = require('../models/Task');
const Course = require('../models/Course');
const mongoose = require('mongoose');
const Notification = require('../models/Notification');

// Task create karna
exports.createTask = async (req, res, next) => {
    try {
        const { title, type, dueDate, course } = req.body;
        if (typeof title !== 'string' || !title.trim() || title.trim().length > 160 || !['assignment', 'quiz', 'exam'].includes(type) || !dueDate || typeof course !== 'string' || !mongoose.Types.ObjectId.isValid(course)) {
            return res.status(400).json({ message: 'Enter a title, valid type, due date, and course.' });
        }
        const parsedDueDate = new Date(dueDate);
        if (Number.isNaN(parsedDueDate.getTime()) || parsedDueDate.getTime() > Date.now() + 5 * 365 * 86400000) return res.status(400).json({ message: 'Enter a valid due date within the next five years.' });
        const ownsCourse = await Course.exists({ _id: course, user: req.user._id });
        if (!ownsCourse) return res.status(404).json({ message: 'Course not found.' });
        const task = await Task.create({ title: title.trim(), type, dueDate: parsedDueDate, course, user: req.user._id });
        res.status(201).json(task);
    } catch (err) { next(err); }
};

// User ke saare tasks lena (Course details ke sath)
exports.getTasks = async (req, res, next) => {
    try {
        const tasks = await Task.find({ user: req.user._id }).populate('course', 'title code');
        res.json(tasks);
    } catch (err) { next(err); }
};

// Task update karna (Jaise status 'completed' karna)
exports.updateTask = async (req, res, next) => {
    try {
        const allowed = ['title', 'type', 'dueDate', 'status'];
        const patch = {};
        for (const key of allowed) if (req.body[key] !== undefined) patch[key] = req.body[key];

        if (Object.keys(patch).length === 0) {
            return res.status(400).json({ message: 'No valid fields to update' });
        }

        if (patch.title !== undefined && (typeof patch.title !== 'string' || !patch.title.trim() || patch.title.trim().length > 160)) return res.status(400).json({ message: 'Task title must be between 1 and 160 characters.' });
        if (patch.type !== undefined && !['assignment', 'quiz', 'exam'].includes(patch.type)) return res.status(400).json({ message: 'Choose assignment, quiz, or exam.' });
        if (patch.status !== undefined && !['pending', 'completed'].includes(patch.status)) return res.status(400).json({ message: 'Choose a valid task status.' });
        if (patch.dueDate !== undefined) {
            const dueDate = new Date(patch.dueDate);
            if (Number.isNaN(dueDate.getTime())) return res.status(400).json({ message: 'Enter a valid due date.' });
            patch.dueDate = dueDate;
        }
        if (patch.title !== undefined) patch.title = patch.title.trim();
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid task ID.' });

        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            patch,
            { new: true, runValidators: true }
        );
        if (!task) return res.status(404).json({ message: 'Task not found' });
        if (task.status === 'completed') await Notification.updateMany({ user: req.user._id, sourceKey: { $in: [`task:${task._id}:due-soon`, `task:${task._id}:overdue`] } }, { $set: { dismissedAt: new Date(), readAt: new Date() } });
        res.json(task);
    } catch (err) { next(err); }
};

exports.deleteTask = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid task ID.' });
        const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!task) return res.status(404).json({ message: 'Task not found' });
        await Notification.updateMany({ user: req.user._id, sourceKey: { $in: [`task:${task._id}:due-soon`, `task:${task._id}:overdue`] } }, { $set: { dismissedAt: new Date(), readAt: new Date() } });
        res.json({ message: 'Task deleted' });
    } catch (err) { next(err); }
};
