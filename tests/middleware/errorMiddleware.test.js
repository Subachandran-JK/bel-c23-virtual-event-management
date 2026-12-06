const { notFound, errorHandler } = require('../../src/middleware/errorMiddleware');
const { createError } = require('../../src/utils/createError');

const mockResponse = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};

describe('notFound', () => {
    it('Should return 404 with the route in the message', () => {
        const res = mockResponse();

        notFound({ method: 'GET', originalUrl: '/abc' }, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: 'Route GET /abc not found' });
    });
});

describe('errorHandler', () => {
    it('Should use the status and message from createError', () => {
        const res = mockResponse();

        errorHandler(createError(404, 'Event not found'), {}, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: 'Event not found' });
    });

    it('Should return 400 for invalid JSON', () => {
        const res = mockResponse();
        const err = new Error('Unexpected token');
        err.type = 'entity.parse.failed';

        errorHandler(err, {}, res);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    it('Should hide the real message for unknown errors', () => {
        const res = mockResponse();
        const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        errorHandler(new Error('database exploded'), {}, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ message: 'Something went wrong' });

        errorSpy.mockRestore();
    });
});
