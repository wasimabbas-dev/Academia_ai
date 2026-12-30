const mongoose = require('mongoose');

const materialFileSchema = new mongoose.Schema({
    material: { type: mongoose.Schema.Types.ObjectId, ref: 'Material', required: true, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    contentType: { type: String, enum: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/png', 'image/jpeg', 'image/webp'], default: 'application/pdf' },
    data: { type: Buffer, required: true, select: false },
}, { timestamps: true });

module.exports = mongoose.model('MaterialFile', materialFileSchema);
