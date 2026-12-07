const mongoose = require('mongoose');

const chunkSchema = new mongoose.Schema({
    text: { type: String, required: true },
    page: { type: Number },
    embedding: { type: [Number], required: true },
}, { _id: false });

const materialSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    fileName: { type: String, required: true },
    extractedText: { type: String },
    chunks: [chunkSchema],
    chunkCount: { type: Number, default: 0 },
    pageCount: { type: Number, default: 0 },
}, { timestamps: true });

// Atlas Vector Search index (create in Atlas UI — see Phase B Step B3)
// This index definition is documentation only; Mongoose cannot create Atlas Search indexes.
// {
//   "fields": [
//     { "type": "vector", "path": "chunks.embedding", "numDimensions": 3072, "similarity": "cosine" },
//     { "type": "filter", "path": "user" },
//     { "type": "filter", "path": "course" }
//   ]
// }

module.exports = mongoose.model('Material', materialSchema);