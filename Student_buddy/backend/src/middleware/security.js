const buckets = new Map();

function securityHeaders(req, res, next) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
    next();
}

function createRateLimiter({ windowMs, limit, bucket }) {
    return (req, res, next) => {
        const now = Date.now();
        const key = `${bucket}:${req.ip || req.socket.remoteAddress || 'unknown'}`;
        let entry = buckets.get(key);
        if (!entry || entry.resetAt <= now) {
            entry = { count: 0, resetAt: now + windowMs };
            buckets.set(key, entry);
        }
        entry.count += 1;
        res.setHeader('RateLimit-Limit', String(limit));
        res.setHeader('RateLimit-Remaining', String(Math.max(limit - entry.count, 0)));
        if (entry.count > limit) {
            res.setHeader('Retry-After', String(Math.max(1, Math.ceil((entry.resetAt - now) / 1000))));
            return res.status(429).json({ message: 'Too many requests. Please wait a moment and try again.' });
        }
        next();
    };
}

const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of buckets) {
        if (entry.resetAt <= now) buckets.delete(key);
    }
}, 5 * 60 * 1000);
cleanup.unref();

module.exports = { securityHeaders, createRateLimiter };
