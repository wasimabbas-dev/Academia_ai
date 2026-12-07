const Syllabus = require('../models/Syllabus');

// Syllabus add ya update karna
exports.upsertSyllabus = async (req, res) => {
    try {
        // Agar course ka syllabus pehle se hai to update hoga, nahi to naya banega
        const syllabus = await Syllabus.findOneAndUpdate(
            { course: req.body.course, user: req.user._id },
            { topics: req.body.topics },
            { new: true, upsert: true }
        );
        res.status(201).json(syllabus);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Course ID ke zariye syllabus lena
exports.getSyllabus = async (req, res) => {
    try {
        const syllabus = await Syllabus.findOne({
            course: req.params.courseId,
            user: req.user._id
        });
        // Agar syllabus nahi mila to empty topics return karega
        res.json(syllabus || { topics: [] });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};