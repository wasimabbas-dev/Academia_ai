const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
    actorId: { type: String, default: null, index: true },
    action: { type: String, required: true, maxlength: 160 },
    outcome: { type: String, enum: ['success'], default: 'success' },
    statusCode: { type: Number, min: 200, max: 299 },
}, { timestamps: { createdAt: true, updatedAt: false } });

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 180 });
module.exports = mongoose.model('AuditLog', auditLogSchema);
