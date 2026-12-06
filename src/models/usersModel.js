// users are kept in memory, so they are lost when the server restarts
const users = [];
let nextId = 1;

const findUserByEmail = (email) => {
    return users.find((user) => user.email === email);
};

const findUserById = (id) => {
    return users.find((user) => user.id === id);
};

const addUser = (user) => {
    const newUser = { id: nextId, ...user };
    nextId++;
    users.push(newUser);
    return newUser;
};

module.exports = { findUserByEmail, findUserById, addUser };
