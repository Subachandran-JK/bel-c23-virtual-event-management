const logger = (req, res, next) => {
    const start = Date.now();

    // runs after the response is sent, so we know the status code
    res.on('finish', () => {
        const timeTaken = Date.now() - start;
        console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${timeTaken}ms`);
    });

    next();
};

module.exports = { logger };
