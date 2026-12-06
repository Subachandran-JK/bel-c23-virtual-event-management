const eventsModel = require('../models/eventsModel');

const getEvents = () => {
    return eventsModel.getAllEvents();
};

module.exports = { getEvents };
