const bcrypt = require('bcrypt');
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

module.exports = { registerUser };
