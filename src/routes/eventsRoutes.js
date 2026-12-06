const express = require('express');
const { isAuthorized, requireRole } = require('../middleware/authMiddleware');
const { validateEvent } = require('../middleware/validateMiddleware');
const {
    getEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent,
    registerForEvent,
    getMyRegistrations,
    cancelRegistration
} = require('../controller/eventsController');

const router = express.Router();

// every events route needs a logged in user
router.use(isAuthorized);

router.get('/', (req, res) => {
    res.json(getEvents());
});

// has to be above '/:id', otherwise "registrations" is treated as an id
router.get('/registrations', (req, res) => {
    res.json(getMyRegistrations(req.decodedToken.id));
});

router.get('/:id', (req, res) => {
    const event = getEventById(parseInt(req.params.id));
    res.json(event);
});

router.post('/', requireRole('organizer'), validateEvent, (req, res) => {
    const event = createEvent(req.body, req.decodedToken.id);
    res.status(201).json(event);
});

router.put('/:id', requireRole('organizer'), validateEvent, (req, res) => {
    const event = updateEvent(parseInt(req.params.id), req.body, req.decodedToken.id);
    res.json(event);
});

router.delete('/:id', requireRole('organizer'), (req, res) => {
    deleteEvent(parseInt(req.params.id), req.decodedToken.id);
    res.json({ message: 'Event deleted' });
});

router.post('/:id/register', async (req, res) => {
    const event = await registerForEvent(parseInt(req.params.id), req.decodedToken.id);
    res.status(201).json({ message: 'Registered for event', event });
});

router.delete('/:id/register', (req, res) => {
    cancelRegistration(parseInt(req.params.id), req.decodedToken.id);
    res.json({ message: 'Registration cancelled' });
});

module.exports = router;
