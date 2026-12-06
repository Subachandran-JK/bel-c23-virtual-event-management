// events are kept in memory, so they are lost when the server restarts
const events = [];
let nextId = 1;

const getAllEvents = () => {
    return events;
};

const findEventById = (id) => {
    return events.find((event) => event.id === id);
};

const addEvent = (event) => {
    const newEvent = { id: nextId, ...event, participants: [] };
    nextId++;
    events.push(newEvent);
    return newEvent;
};

const updateEvent = (id, updates) => {
    const event = findEventById(id);
    Object.assign(event, updates);
    return event;
};

const deleteEvent = (id) => {
    const index = events.findIndex((event) => event.id === id);
    events.splice(index, 1);
};

const addParticipant = (eventId, userId) => {
    const event = findEventById(eventId);
    event.participants.push(userId);
    return event;
};

const removeParticipant = (eventId, userId) => {
    const event = findEventById(eventId);
    event.participants = event.participants.filter((id) => id !== userId);
    return event;
};

const getEventsByParticipant = (userId) => {
    return events.filter((event) => event.participants.includes(userId));
};

module.exports = {
    getAllEvents,
    findEventById,
    addEvent,
    updateEvent,
    deleteEvent,
    addParticipant,
    removeParticipant,
    getEventsByParticipant
};
