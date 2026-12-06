// error with a status code, so errorHandler knows what to send back
const createError = (status, message) => {
    const err = new Error(message);
    err.status = status;
    return err;
};

module.exports = { createError };
