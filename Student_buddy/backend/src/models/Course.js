const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    code: { type: String, trim: true, maxlength: 40 }, // e.g., CS-101
    instructor: { type: String, trim: true, maxlength: 120 },
    materials: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Material' }],
    materialCount: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
