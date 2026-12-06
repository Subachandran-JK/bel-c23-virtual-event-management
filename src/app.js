require('dotenv').config({ quiet: true });
const express = require('express');
const { logger } = require('./middleware/loggerMiddleware');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const usersRoutes = require('./routes/usersRoutes');
const eventsRoutes = require('./routes/eventsRoutes');

if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is missing. Add it to your .env file (see .env.example)');
    process.exit(1);
}

const app = express();
const PORT = parseInt(process.env.PORT) || 3000;

app.use(logger);
app.use(express.json());

app.use('/', usersRoutes); // OCP
app.use('/events', eventsRoutes); // OCP

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, (err) => {
    if (err) {
        return console.log('Something bad happened', err);
    }
    console.log(`Server is running on port ${PORT}`);
});
