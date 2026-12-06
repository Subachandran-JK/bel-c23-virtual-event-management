const eventsModel = require('../models/eventsModel');
const { createError } = require('../utils/createError');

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

module.exports = { getEvents, getEventById, createEvent, updateEvent, deleteEvent };
