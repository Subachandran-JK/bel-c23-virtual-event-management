const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const router = require('../../src/routes/eventsRoutes');
const eventsController = require('../../src/controller/eventsController');
const { errorHandler } = require('../../src/middleware/errorMiddleware');
const { createError } = require('../../src/utils/createError');

jest.mock('../../src/controller/eventsController');

process.env.JWT_SECRET = 'test-secret';

const app = express();
app.use(express.json());
app.use('/events', router);
app.use(errorHandler);

const organizerToken = jwt.sign({ id: 1, role: 'organizer' }, process.env.JWT_SECRET);
const attendeeToken = jwt.sign({ id: 2, role: 'attendee' }, process.env.JWT_SECRET);

const event = {
    id: 1,
    title: 'Node meetup',
    description: 'Talks on Express',
    date: '2027-01-20',
    time: '18:30',
    organizerId: 1,
    participants: []
};

const eventData = {
    title: 'Node meetup',
    description: 'Talks on Express',
    date: '2027-01-20',
    time: '18:30'
};

beforeEach(() => {
    jest.resetAllMocks();
});

describe('Events routes need a token', () => {
    it('Should return 401 without a token', async () => {
        await request(app).get('/events').expect(401);

        expect(eventsController.getEvents).not.toHaveBeenCalled();
    });
});

describe('GET /events', () => {
    it('Should return all events', async () => {
        eventsController.getEvents.mockReturnValue([event]);

        const response = await request(app)
            .get('/events')
            .set('Authorization', `Bearer ${attendeeToken}`)
            .expect(200);

        expect(response.body).toEqual([event]);
    });
});

describe('GET /events/registrations', () => {
    it('Should return the events of the logged in user', async () => {
        eventsController.getMyRegistrations.mockReturnValue([event]);

        await request(app)
            .get('/events/registrations')
            .set('Authorization', `Bearer ${attendeeToken}`)
            .expect(200);

        expect(eventsController.getMyRegistrations).toHaveBeenCalledWith(2);
        expect(eventsController.getEventById).not.toHaveBeenCalled();
    });
});

describe('GET /events/:id', () => {
    it('Should return one event', async () => {
        eventsController.getEventById.mockReturnValue(event);

        const response = await request(app)
            .get('/events/1')
            .set('Authorization', `Bearer ${attendeeToken}`)
            .expect(200);

        expect(response.body).toEqual(event);
        expect(eventsController.getEventById).toHaveBeenCalledWith(1);
    });

    it('Should return 404 if the event does not exist', async () => {
        eventsController.getEventById.mockImplementation(() => {
            throw createError(404, 'Event not found');
        });

        const response = await request(app)
            .get('/events/99')
            .set('Authorization', `Bearer ${attendeeToken}`)
            .expect(404);

        expect(response.body.message).toBe('Event not found');
    });
});

describe('POST /events', () => {
    it('Should create an event for an organizer', async () => {
        eventsController.createEvent.mockReturnValue(event);

        await request(app)
            .post('/events')
            .set('Authorization', `Bearer ${organizerToken}`)
            .send(eventData)
            .expect(201);

        expect(eventsController.createEvent).toHaveBeenCalledWith(eventData, 1);
    });

    it('Should return 403 for an attendee', async () => {
        await request(app)
            .post('/events')
            .set('Authorization', `Bearer ${attendeeToken}`)
            .send(eventData)
            .expect(403);

        expect(eventsController.createEvent).not.toHaveBeenCalled();
    });

    it('Should return 400 if the date is not valid', async () => {
        await request(app)
            .post('/events')
            .set('Authorization', `Bearer ${organizerToken}`)
            .send({ ...eventData, date: '20-01-2027' })
            .expect(400);

        expect(eventsController.createEvent).not.toHaveBeenCalled();
    });
});

describe('PUT /events/:id', () => {
    it('Should update the event', async () => {
        eventsController.updateEvent.mockReturnValue(event);

        await request(app)
            .put('/events/1')
            .set('Authorization', `Bearer ${organizerToken}`)
            .send(eventData)
            .expect(200);

        expect(eventsController.updateEvent).toHaveBeenCalledWith(1, eventData, 1);
    });

    it('Should return 403 if the organizer does not own the event', async () => {
        eventsController.updateEvent.mockImplementation(() => {
            throw createError(403, 'You can only update your own events');
        });

        await request(app)
            .put('/events/1')
            .set('Authorization', `Bearer ${organizerToken}`)
            .send(eventData)
            .expect(403);
    });
});

describe('DELETE /events/:id', () => {
    it('Should delete the event', async () => {
        const response = await request(app)
            .delete('/events/1')
            .set('Authorization', `Bearer ${organizerToken}`)
            .expect(200);

        expect(response.body.message).toBe('Event deleted');
        expect(eventsController.deleteEvent).toHaveBeenCalledWith(1, 1);
    });
});

describe('POST /events/:id/register', () => {
    it('Should register the user for the event', async () => {
        eventsController.registerForEvent.mockResolvedValue({ ...event, participants: [2] });

        const response = await request(app)
            .post('/events/1/register')
            .set('Authorization', `Bearer ${attendeeToken}`)
            .expect(201);

        expect(response.body.message).toBe('Registered for event');
        expect(eventsController.registerForEvent).toHaveBeenCalledWith(1, 2);
    });

    it('Should return 409 if already registered', async () => {
        eventsController.registerForEvent.mockRejectedValue(
            createError(409, 'You are already registered for this event')
        );

        await request(app)
            .post('/events/1/register')
            .set('Authorization', `Bearer ${attendeeToken}`)
            .expect(409);
    });
});

describe('DELETE /events/:id/register', () => {
    it('Should cancel the registration', async () => {
        const response = await request(app)
            .delete('/events/1/register')
            .set('Authorization', `Bearer ${attendeeToken}`)
            .expect(200);

        expect(response.body.message).toBe('Registration cancelled');
        expect(eventsController.cancelRegistration).toHaveBeenCalledWith(1, 2);
    });
});
