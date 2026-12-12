const mongoose = require('mongoose');

const supportIssueSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, enum: ['bug', 'account', 'ai-answer', 'suggestion', 'other'], default: 'other' },
    subject: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    status: { type: String, enum: ['open', 'in-progress', 'resolved'], default: 'open' },
    resolution: { type: String, maxlength: 1000, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('SupportIssue', supportIssueSchema);
