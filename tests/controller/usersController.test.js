const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { registerUser, loginUser } = require('../../src/controller/usersController');
const usersModel = require('../../src/models/usersModel');

jest.mock('../../src/models/usersModel');

process.env.JWT_SECRET = 'test-secret';

beforeEach(() => {
    jest.resetAllMocks();
});

describe('registerUser', () => {
    it('Should create a user and not return the password', async () => {
        usersModel.findUserByEmail.mockReturnValue(undefined);
        usersModel.addUser.mockImplementation((user) => ({ id: 1, ...user }));

        const result = await registerUser({
            name: 'Ravi',
            email: 'ravi@test.com',
            password: 'secret123'
        });

        expect(result).toEqual({ id: 1, name: 'Ravi', email: 'ravi@test.com', role: 'attendee' });
        expect(usersModel.addUser).toHaveBeenCalledTimes(1);

        // password should be saved hashed, not as plain text
        const savedUser = usersModel.addUser.mock.calls[0][0];
        expect(savedUser.password).not.toBe('secret123');
        expect(await bcrypt.compare('secret123', savedUser.password)).toBe(true);
    });

    it('Should keep the organizer role', async () => {
        usersModel.findUserByEmail.mockReturnValue(undefined);
        usersModel.addUser.mockImplementation((user) => ({ id: 2, ...user }));

        const result = await registerUser({
            name: 'Asha',
            email: 'asha@test.com',
            password: 'secret123',
            role: 'organizer'
        });

        expect(result.role).toBe('organizer');
    });

    it('Should throw 409 if the email is already registered', async () => {
        usersModel.findUserByEmail.mockReturnValue({ id: 1, email: 'ravi@test.com' });

        await expect(
            registerUser({ name: 'Ravi', email: 'ravi@test.com', password: 'secret123' })
        ).rejects.toMatchObject({ status: 409, message: 'Email already registered' });

        expect(usersModel.addUser).not.toHaveBeenCalled();
    });
});

describe('loginUser', () => {
    it('Should return a token with the user id and role', async () => {
        const hashedPassword = await bcrypt.hash('secret123', 10);
        usersModel.findUserByEmail.mockReturnValue({
            id: 3,
            email: 'asha@test.com',
            password: hashedPassword,
            role: 'organizer'
        });

        const token = await loginUser({ email: 'asha@test.com', password: 'secret123' });
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        expect(decoded.id).toBe(3);
        expect(decoded.role).toBe('organizer');
    });

    it('Should throw 401 if the user does not exist', async () => {
        usersModel.findUserByEmail.mockReturnValue(undefined);

        await expect(
            loginUser({ email: 'nobody@test.com', password: 'secret123' })
        ).rejects.toMatchObject({ status: 401, message: 'Invalid email or password' });
    });

    it('Should throw 401 if the password is wrong', async () => {
        const hashedPassword = await bcrypt.hash('secret123', 10);
        usersModel.findUserByEmail.mockReturnValue({ id: 3, email: 'asha@test.com', password: hashedPassword });

        await expect(
            loginUser({ email: 'asha@test.com', password: 'wrongpass' })
        ).rejects.toMatchObject({ status: 401, message: 'Invalid email or password' });
    });
});
