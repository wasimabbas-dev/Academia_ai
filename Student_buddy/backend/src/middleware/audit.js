const AuditLog = require('../models/AuditLog');

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function auditSuccessfulChanges(req, res, next) {
    if (!MUTATING_METHODS.has(req.method)) return next();

    res.once('finish', () => {
        if (res.statusCode < 200 || res.statusCode >= 300) return;
        // Store only the operation path and actor ID. Never persist request bodies,
        // query strings, IP addresses, tokens, emails, or student/AI content.
        const safePath = req.path.replace(/[a-f\d]{24}/gi, ':id').slice(0, 120);
        const entry = {
            actorId: req.user?._id ? String(req.user._id) : null,
            action: `${req.method} ${safePath}`,
            statusCode: res.statusCode,
        };
        AuditLog.create(entry).catch(() => {
            console.error('Audit log write failed.');
        });
    });
    next();
}

module.exports = auditSuccessfulChanges;
