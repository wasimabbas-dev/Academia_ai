const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    code: { type: String }, // e.g., CS-101
    instructor: { type: String },
    materials: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Material' }],
    materialCount: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);