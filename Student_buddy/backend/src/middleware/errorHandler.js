module.exports = (err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.name === 'MulterError') {
        const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
        return res.status(status).json({ message: err.code === 'LIMIT_FILE_SIZE' ? 'PDF files must be 5 MB or smaller.' : 'The uploaded file could not be processed.' });
    }
    const statusCode = err.statusCode || err.status;
    if (!statusCode || statusCode >= 500) {
        console.error('[ERROR]', err.message);
    }

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        return res.status(400).json({ message: `Invalid ${err.path}: ${err.value}` });
    }

    // Mongoose validation
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map((e) => e.message);
        return res.status(400).json({ message: messages.join(', ') });
    }

    // Duplicate key (e.g. email already exists)
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue || {})[0] || 'field';
        return res.status(409).json({ message: `${field} already exists` });
    }

    res.status(statusCode || 500).json({ message: statusCode && statusCode < 500 ? err.message : 'The request could not be completed. Please try again.' });
};
