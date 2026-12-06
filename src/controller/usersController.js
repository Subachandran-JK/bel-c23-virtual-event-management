const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const usersModel = require('../models/usersModel');
const { createError } = require('../utils/createError');

const SALT_ROUNDS = 10;

const registerUser = async ({ name, email, password, role }) => {
    const existingUser = usersModel.findUserByEmail(email);
    if (existingUser) {
        throw createError(409, 'Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = usersModel.addUser({
        name,
        email,
        password: hashedPassword,
        role: role || 'attendee'
    });

    // never send the password back
    return { id: user.id, name: user.name, email: user.email, role: user.role };
};

const loginUser = async ({ email, password }) => {
    const user = usersModel.findUserByEmail(email);
    if (!user) {
        throw createError(401, 'Invalid email or password');
    }

    // check the password first, only then create the token
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        throw createError(401, 'Invalid email or password');
    }

    const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );
    return token;
};

module.exports = { registerUser, loginUser };
