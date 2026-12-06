const jwt = require('jsonwebtoken');

const isAuthorized = (req, res, next) => {
    const authHeader = req.headers.authorization;

    // header should look like "Bearer <token>"
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Token missing' });
    }

    const token = authHeader.split(' ')[1];
    let decodedToken;
    try {
        decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }

    req.decodedToken = decodedToken;
    next();
};

// use after isAuthorized, e.g. requireRole('organizer')
const requireRole = (role) => {
    return (req, res, next) => {
        if (req.decodedToken.role !== role) {
            return res.status(403).json({ message: `Only ${role}s can do this` });
        }
        next();
    };
};

module.exports = { isAuthorized, requireRole };
