const { sendEmail } = require('../../src/utils/sendEmail');

describe('sendEmail', () => {
    it('Should resolve after logging the email', async () => {
        jest.useFakeTimers();
        const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

        const promise = sendEmail('ravi@test.com', 'Hello', 'Test mail');
        jest.advanceTimersByTime(500);
        await promise;

        expect(logSpy).toHaveBeenCalledWith('Email sent to ravi@test.com');

        logSpy.mockRestore();
        jest.useRealTimers();
    });
});
