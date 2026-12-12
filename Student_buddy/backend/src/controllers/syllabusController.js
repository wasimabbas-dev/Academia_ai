const Syllabus = require('../models/Syllabus');
const Course = require('../models/Course');
const mongoose = require('mongoose');

// Syllabus add ya update karna
exports.upsertSyllabus = async (req, res, next) => {
    try {
        const { course, topics } = req.body;
        if (typeof course !== 'string' || !mongoose.Types.ObjectId.isValid(course)) return res.status(400).json({ message: 'Invalid course ID.' });
        if (!Array.isArray(topics) || topics.length > 300 || topics.some((topic) => typeof topic.title !== 'string' || !topic.title.trim() || topic.title.trim().length > 200)) {
            return res.status(400).json({ message: 'Provide up to 300 topics with titles no longer than 200 characters.' });
        }
        const ownsCourse = await Course.exists({ _id: course, user: req.user._id });
        if (!ownsCourse) return res.status(404).json({ message: 'Course not found.' });
        const safeTopics = topics.map((topic) => ({ title: topic.title.trim(), isCompleted: Boolean(topic.isCompleted) }));
        // Agar course ka syllabus pehle se hai to update hoga, nahi to naya banega
        const syllabus = await Syllabus.findOneAndUpdate(
            { course, user: req.user._id },
            { topics: safeTopics },
            { new: true, upsert: true, runValidators: true }
        );
        res.status(201).json(syllabus);
    } catch (err) { next(err); }
};

// Course ID ke zariye syllabus lena
exports.getSyllabus = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.courseId)) return res.status(400).json({ message: 'Invalid course ID.' });
        const syllabus = await Syllabus.findOne({
            course: req.params.courseId,
            user: req.user._id
        });
        // Agar syllabus nahi mila to empty topics return karega
        res.json(syllabus || { topics: [] });
    } catch (err) { next(err); }
};
