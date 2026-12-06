// events are kept in memory, so they are lost when the server restarts
const events = [];

const getAllEvents = () => {
    return events;
};

module.exports = { getAllEvents };
