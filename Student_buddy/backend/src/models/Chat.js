const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course',
            index: true,
        },
        question: { type: String, required: true, trim: true },
        answer: { type: String, required: true },
        sources: [
            {
                index: { type: Number },
                fileName: { type: String },
                page: { type: Number },
                snippet: { type: String },
            },
        ],
        confidence: { type: Number, default: 0 },
        isNotFound: { type: Boolean, default: false },
        grounded: { type: Boolean, default: false },
        model: { type: String },
    },
    { timestamps: true },
);

// Index to fetch a user's most recent chats quickly
chatSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Chat', chatSchema);
