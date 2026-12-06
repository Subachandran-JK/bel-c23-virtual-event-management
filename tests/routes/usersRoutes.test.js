const request = require('supertest');
const express = require('express');
const router = require('../../src/routes/usersRoutes');
const { registerUser, loginUser } = require('../../src/controller/usersController');
const { errorHandler } = require('../../src/middleware/errorMiddleware');
const { createError } = require('../../src/utils/createError');

jest.mock('../../src/controller/usersController');

const app = express();
app.use(express.json());
app.use(router);
app.use(errorHandler);

const newUser = {
    name: 'Ravi',
    email: 'ravi@test.com',
    password: 'secret123'
};

beforeEach(() => {
    jest.resetAllMocks();
});

describe('POST /register', () => {
    it('Should register a user and return 201', async () => {
        registerUser.mockResolvedValue({ id: 1, name: 'Ravi', email: 'ravi@test.com', role: 'attendee' });

        const response = await request(app).post('/register').send(newUser).expect(201);

        expect(response.body.email).toBe('ravi@test.com');
        expect(response.body.password).toBeUndefined();
        expect(registerUser).toHaveBeenCalledWith(newUser);
    });

    it('Should return 400 if fields are missing', async () => {
        const response = await request(app).post('/register').send({ name: 'Ravi' }).expect(400);

        expect(response.body.message).toBe('Missing required fields: email, password');
        expect(registerUser).not.toHaveBeenCalled();
    });

    it('Should return 409 if the email is already registered', async () => {
        registerUser.mockRejectedValue(createError(409, 'Email already registered'));

        const response = await request(app).post('/register').send(newUser).expect(409);

        expect(response.body.message).toBe('Email already registered');
    });
});

describe('POST /login', () => {
    it('Should return a token', async () => {
        loginUser.mockResolvedValue('fake-token');

        const response = await request(app)
            .post('/login')
            .send({ email: 'ravi@test.com', password: 'secret123' })
            .expect(200);

        expect(response.body).toEqual({ token: 'fake-token' });
    });

    it('Should return 400 if the password is missing', async () => {
        await request(app).post('/login').send({ email: 'ravi@test.com' }).expect(400);

        expect(loginUser).not.toHaveBeenCalled();
    });

    it('Should return 401 for wrong credentials', async () => {
        loginUser.mockRejectedValue(createError(401, 'Invalid email or password'));

        const response = await request(app)
            .post('/login')
            .send({ email: 'ravi@test.com', password: 'wrongpass' })
            .expect(401);

        expect(response.body.message).toBe('Invalid email or password');
    });
});
