const mongoose = require('mongoose');

const syllabusSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    topics: [{
        title: { type: String, required: true },
        isCompleted: { type: Boolean, default: false }
    }]
}, { timestamps: true });

module.exports = mongoose.model('Syllabus', syllabusSchema);