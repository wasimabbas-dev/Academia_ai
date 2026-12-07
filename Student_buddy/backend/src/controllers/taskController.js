const Task = require('../models/Task');

// Task create karna
exports.createTask = async (req, res, next) => {
    try {
        const { title, type, dueDate } = req.body;
        if (!title || !type || !dueDate) {
            return res.status(400).json({ message: 'title, type and dueDate are required' });
        }
        const task = await Task.create({ ...req.body, user: req.user._id });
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

        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            patch,
            { new: true, runValidators: true }
        );
        if (!task) return res.status(404).json({ message: 'Task not found' });
        res.json(task);
    } catch (err) { next(err); }
};

exports.deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!task) return res.status(404).json({ message: 'Task not found' });
        res.json({ message: 'Task deleted' });
    } catch (err) { next(err); }
};