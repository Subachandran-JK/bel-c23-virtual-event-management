const ROLES = ['organizer', 'attendee'];

const isEmpty = (value) => {
    return typeof value !== 'string' || value.trim() === '';
};

const isValidEmail = (email) => {
    return /^\S+@\S+\.\S+$/.test(email);
};

// date should be YYYY-MM-DD
const isValidDate = (date) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }
    const parsed = new Date(date);
    // also catches dates like 2027-02-30 that JS rolls over to March
    return !isNaN(parsed) && parsed.toISOString().slice(0, 10) === date;
};

// time should be HH:MM in 24 hour format
const isValidTime = (time) => {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
};

const getMissingFields = (body, fields) => {
    return fields.filter((field) => isEmpty(body[field]));
};

const validateRegister = (req, res, next) => {
    const body = req.body || {};

    const missing = getMissingFields(body, ['name', 'email', 'password']);
    if (missing.length > 0) {
        return res.status(400).json({ message: `Missing required fields: ${missing.join(', ')}` });
    }

    if (!isValidEmail(body.email)) {
        return res.status(400).json({ message: 'Email is not valid' });
    }

    if (body.password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // role is optional, defaults to attendee
    if (body.role !== undefined && !ROLES.includes(body.role)) {
        return res.status(400).json({ message: 'Role must be organizer or attendee' });
    }

    next();
};

const validateLogin = (req, res, next) => {
    const body = req.body || {};

    const missing = getMissingFields(body, ['email', 'password']);
    if (missing.length > 0) {
        return res.status(400).json({ message: `Missing required fields: ${missing.join(', ')}` });
    }

    next();
};

const validateEvent = (req, res, next) => {
    const body = req.body || {};

    const missing = getMissingFields(body, ['title', 'description', 'date', 'time']);
    if (missing.length > 0) {
        return res.status(400).json({ message: `Missing required fields: ${missing.join(', ')}` });
    }

    if (!isValidDate(body.date)) {
        return res.status(400).json({ message: 'Date must be a valid date in YYYY-MM-DD format' });
    }

    if (!isValidTime(body.time)) {
        return res.status(400).json({ message: 'Time must be in HH:MM format' });
    }

    next();
};

module.exports = { validateRegister, validateLogin, validateEvent };
