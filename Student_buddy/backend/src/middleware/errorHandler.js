module.exports = (err, req, res, next) => {
    console.error('[ERROR]', err);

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

    res.status(err.status || 500).json({ message: err.message || 'Server error' });
};