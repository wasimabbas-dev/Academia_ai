const mongoose = require('mongoose');

const materialFileSchema = new mongoose.Schema({
    material: { type: mongoose.Schema.Types.ObjectId, ref: 'Material', required: true, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    contentType: { type: String, enum: ['application/pdf'], default: 'application/pdf' },
    data: { type: Buffer, required: true, select: false },
}, { timestamps: true });

module.exports = mongoose.model('MaterialFile', materialFileSchema);
