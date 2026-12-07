const Course = require('../models/Course');

exports.createCourse = async (req, res, next) => {
    try {
        if (!req.body.title) {
            return res.status(400).json({ message: 'Course title is required' });
        }
        const course = await Course.create({ ...req.body, user: req.user._id });
        res.status(201).json(course);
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