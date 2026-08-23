import Log from '../models/Log.js';

/**
 * Logger middleware — logs user/admin actions (POST, PATCH, PUT, DELETE) to MongoDB.
 * Does not log GET requests to avoid noise.
 */
function logger(req, res, next) {
    const method = req.method.toUpperCase();

    // Skip GET requests
    if (method === 'GET') {
        return next();
    }

    const logEntry = new Log({
        method: method,
        url: req.originalUrl || req.url,
        userId: req.session?.userId ?? null,
        userName: req.session?.name ?? null,
        isAdmin: req.session?.isAdmin ?? null,
        timestamp: new Date(),
    });

    logEntry.save().catch((err) => {
        console.error('Logger save error:', err);
    });

    next();
}

export default logger;

