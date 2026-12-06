const eventsModel = require('../../src/models/eventsModel');

// the model keeps its data in memory, so these tests run in order
// and build on each other

const eventData = {
    title: 'Node meetup',
    description: 'Talks on Express',
    date: '2027-01-20',
    time: '18:30',
    organizerId: 1
};

describe('eventsModel', () => {
    it('Should add an event with an id and an empty participant list', () => {
        const event = eventsModel.addEvent(eventData);

        expect(event.id).toBe(1);
        expect(event.participants).toEqual([]);
        expect(eventsModel.getAllEvents()).toHaveLength(1);
    });

    it('Should find an event by id', () => {
        expect(eventsModel.findEventById(1).title).toBe('Node meetup');
        expect(eventsModel.findEventById(99)).toBeUndefined();
    });

    it('Should update the event fields', () => {
        const event = eventsModel.updateEvent(1, { title: 'Node meetup v2' });

        expect(event.title).toBe('Node meetup v2');
        expect(event.organizerId).toBe(1);
    });

    it('Should add and remove participants', () => {
        eventsModel.addParticipant(1, 5);
        eventsModel.addParticipant(1, 6);
        expect(eventsModel.findEventById(1).participants).toEqual([5, 6]);
        expect(eventsModel.getEventsByParticipant(5)).toHaveLength(1);

        eventsModel.removeParticipant(1, 5);
        expect(eventsModel.findEventById(1).participants).toEqual([6]);
        expect(eventsModel.getEventsByParticipant(5)).toHaveLength(0);
    });

    it('Should not reuse an id after a delete', () => {
        eventsModel.deleteEvent(1);
        expect(eventsModel.getAllEvents()).toHaveLength(0);

        const event = eventsModel.addEvent(eventData);
        expect(event.id).toBe(2);
    });
});
