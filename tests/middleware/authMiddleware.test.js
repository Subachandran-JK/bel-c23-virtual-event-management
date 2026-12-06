const jwt = require('jsonwebtoken');
const { isAuthorized, requireRole } = require('../../src/middleware/authMiddleware');

process.env.JWT_SECRET = 'test-secret';

// small fake res object so we can check status and json calls
const mockResponse = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};

describe('isAuthorized', () => {
    it('Should call next and set decodedToken for a valid token', () => {
        const token = jwt.sign({ id: 1, role: 'organizer' }, process.env.JWT_SECRET);
        const req = { headers: { authorization: `Bearer ${token}` } };
        const res = mockResponse();
        const next = jest.fn();

        isAuthorized(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(req.decodedToken.id).toBe(1);
        expect(req.decodedToken.role).toBe('organizer');
    });

    it('Should return 401 if there is no token', () => {
        const req = { headers: {} };
        const res = mockResponse();
        const next = jest.fn();

        isAuthorized(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ message: 'Token missing' });
        expect(next).not.toHaveBeenCalled();
    });

    it('Should return 401 if the header has no Bearer prefix', () => {
        const token = jwt.sign({ id: 1, role: 'organizer' }, process.env.JWT_SECRET);
        const req = { headers: { authorization: token } };
        const res = mockResponse();
        const next = jest.fn();

        isAuthorized(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    it('Should return 401 for an invalid token', () => {
        const req = { headers: { authorization: 'Bearer not.a.token' } };
        const res = mockResponse();
        const next = jest.fn();

        isAuthorized(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ message: 'Invalid or expired token' });
        expect(next).not.toHaveBeenCalled();
    });

    it('Should return 401 for an expired token', () => {
        const token = jwt.sign({ id: 1, role: 'organizer' }, process.env.JWT_SECRET, { expiresIn: -10 });
        const req = { headers: { authorization: `Bearer ${token}` } };
        const res = mockResponse();
        const next = jest.fn();

        isAuthorized(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });
});

describe('requireRole', () => {
    it('Should call next if the role matches', () => {
        const req = { decodedToken: { id: 1, role: 'organizer' } };
        const res = mockResponse();
        const next = jest.fn();

        requireRole('organizer')(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
    });

    it('Should return 403 if the role does not match', () => {
        const req = { decodedToken: { id: 2, role: 'attendee' } };
        const res = mockResponse();
        const next = jest.fn();

        requireRole('organizer')(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(next).not.toHaveBeenCalled();
    });
});
