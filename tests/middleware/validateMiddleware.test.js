const {
    validateRegister,
    validateLogin,
    validateEvent
} = require('../../src/middleware/validateMiddleware');

const mockResponse = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};

// runs the middleware with a body and returns what happened
const run = (middleware, body) => {
    const req = { body };
    const res = mockResponse();
    const next = jest.fn();
    middleware(req, res, next);
    return { res, next };
};

describe('validateRegister', () => {
    const validUser = { name: 'Ravi', email: 'ravi@test.com', password: 'secret123' };

    it('Should call next for a valid user', () => {
        const { next } = run(validateRegister, validUser);

        expect(next).toHaveBeenCalledTimes(1);
    });

    it('Should accept the organizer role', () => {
        const { next } = run(validateRegister, { ...validUser, role: 'organizer' });

        expect(next).toHaveBeenCalledTimes(1);
    });

    it('Should return 400 if the body is missing', () => {
        const { res, next } = run(validateRegister, undefined);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(next).not.toHaveBeenCalled();
    });

    it('Should return 400 for an invalid email', () => {
        const { res } = run(validateRegister, { ...validUser, email: 'ravi.test.com' });

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: 'Email is not valid' });
    });

    it('Should return 400 for a short password', () => {
        const { res } = run(validateRegister, { ...validUser, password: '123' });

        expect(res.status).toHaveBeenCalledWith(400);
    });

    it('Should return 400 for an unknown role', () => {
        const { res } = run(validateRegister, { ...validUser, role: 'admin' });

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: 'Role must be organizer or attendee' });
    });
});

describe('validateLogin', () => {
    it('Should call next when email and password are given', () => {
        const { next } = run(validateLogin, { email: 'ravi@test.com', password: 'secret123' });

        expect(next).toHaveBeenCalledTimes(1);
    });

    it('Should return 400 if the password is missing', () => {
        const { res, next } = run(validateLogin, { email: 'ravi@test.com' });

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: 'Missing required fields: password' });
        expect(next).not.toHaveBeenCalled();
    });
});

describe('validateEvent', () => {
    const validEvent = {
        title: 'Node meetup',
        description: 'Talks on Express',
        date: '2027-01-20',
        time: '18:30'
    };

    it('Should call next for a valid event', () => {
        const { next } = run(validateEvent, validEvent);

        expect(next).toHaveBeenCalledTimes(1);
    });

    it('Should return 400 if fields are missing', () => {
        const { res } = run(validateEvent, { title: 'Node meetup' });

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: 'Missing required fields: description, date, time' });
    });

    it('Should return 400 if a field is only spaces', () => {
        const { res } = run(validateEvent, { ...validEvent, title: '   ' });

        expect(res.status).toHaveBeenCalledWith(400);
    });

    it('Should return 400 for a date in the wrong format', () => {
        const { res } = run(validateEvent, { ...validEvent, date: '20-01-2027' });

        expect(res.status).toHaveBeenCalledWith(400);
    });

    it('Should return 400 for a date that does not exist', () => {
        const { res } = run(validateEvent, { ...validEvent, date: '2027-02-30' });

        expect(res.status).toHaveBeenCalledWith(400);
    });

    it('Should return 400 for an invalid time', () => {
        const { res } = run(validateEvent, { ...validEvent, time: '25:00' });

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: 'Time must be in HH:MM format' });
    });
});
