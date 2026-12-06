const eventsModel = require('../models/eventsModel');
const usersModel = require('../models/usersModel');
const { createError } = require('../utils/createError');
const { sendEmail } = require('../utils/sendEmail');

const getEvents = () => {
    return eventsModel.getAllEvents();
};

const getEventById = (id) => {
    const event = eventsModel.findEventById(id);
    if (!event) {
        throw createError(404, 'Event not found');
    }
    return event;
};

const createEvent = ({ title, description, date, time }, organizerId) => {
    return eventsModel.addEvent({ title, description, date, time, organizerId });
};

const updateEvent = (id, { title, description, date, time }, userId) => {
    const event = getEventById(id);

    // only the organizer who created the event can change it
    if (event.organizerId !== userId) {
        throw createError(403, 'You can only update your own events');
    }

    return eventsModel.updateEvent(id, { title, description, date, time });
};

const deleteEvent = (id, userId) => {
    const event = getEventById(id);

    if (event.organizerId !== userId) {
        throw createError(403, 'You can only delete your own events');
    }

    eventsModel.deleteEvent(id);
};

const registerForEvent = async (eventId, userId) => {
    const event = getEventById(eventId);

    const user = usersModel.findUserById(userId);
    if (!user) {
        throw createError(404, 'User not found');
    }

    if (event.participants.includes(userId)) {
        throw createError(409, 'You are already registered for this event');
    }

    eventsModel.addParticipant(eventId, userId);

    try {
        await sendEmail(
            user.email,
            `Registration confirmed: ${event.title}`,
            `Hi ${user.name}, you are registered for ${event.title} on ${event.date} at ${event.time}.`
        );
    } catch (err) {
        // the registration is still saved even if the email fails
        console.error('Could not send email', err);
    }

    return event;
};

const getMyRegistrations = (userId) => {
    return eventsModel.getEventsByParticipant(userId);
};

const cancelRegistration = (eventId, userId) => {
    const event = getEventById(eventId);

    if (!event.participants.includes(userId)) {
        throw createError(404, 'You are not registered for this event');
    }

    eventsModel.removeParticipant(eventId, userId);
};

module.exports = {
    getEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent,
    registerForEvent,
    getMyRegistrations,
    cancelRegistration
};
