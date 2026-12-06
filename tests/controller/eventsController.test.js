const {
    getEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent,
    registerForEvent,
    getMyRegistrations,
    cancelRegistration
} = require('../../src/controller/eventsController');
const eventsModel = require('../../src/models/eventsModel');
const usersModel = require('../../src/models/usersModel');
const { sendEmail } = require('../../src/utils/sendEmail');

jest.mock('../../src/models/eventsModel');
jest.mock('../../src/models/usersModel');
jest.mock('../../src/utils/sendEmail');

// organizer with id 1 owns this event
const makeEvent = () => ({
    id: 1,
    title: 'Node meetup',
    description: 'Talks on Express',
    date: '2027-01-20',
    time: '18:30',
    organizerId: 1,
    participants: []
});

const eventData = {
    title: 'Node meetup v2',
    description: 'More talks',
    date: '2027-01-21',
    time: '19:00'
};

beforeEach(() => {
    jest.resetAllMocks();
});

describe('getEvents', () => {
    it('Should return all events', () => {
        eventsModel.getAllEvents.mockReturnValue([makeEvent()]);

        expect(getEvents()).toEqual([makeEvent()]);
    });
});

describe('getEventById', () => {
    it('Should return the event', () => {
        eventsModel.findEventById.mockReturnValue(makeEvent());

        expect(getEventById(1)).toEqual(makeEvent());
        expect(eventsModel.findEventById).toHaveBeenCalledWith(1);
    });

    it('Should throw 404 if the event does not exist', () => {
        eventsModel.findEventById.mockReturnValue(undefined);

        expect(() => getEventById(99)).toThrow('Event not found');
    });
});

describe('createEvent', () => {
    it('Should save the event with the organizer id', () => {
        eventsModel.addEvent.mockImplementation((event) => ({ id: 1, ...event, participants: [] }));

        const result = createEvent(eventData, 1);

        expect(eventsModel.addEvent).toHaveBeenCalledWith({ ...eventData, organizerId: 1 });
        expect(result.organizerId).toBe(1);
        expect(result.participants).toEqual([]);
    });
});

describe('updateEvent', () => {
    it('Should update the event for its organizer', () => {
        eventsModel.findEventById.mockReturnValue(makeEvent());
        eventsModel.updateEvent.mockReturnValue({ ...makeEvent(), ...eventData });

        const result = updateEvent(1, eventData, 1);

        expect(eventsModel.updateEvent).toHaveBeenCalledWith(1, eventData);
        expect(result.title).toBe('Node meetup v2');
    });

    it('Should throw 404 if the event does not exist', () => {
        eventsModel.findEventById.mockReturnValue(undefined);

        expect(() => updateEvent(99, eventData, 1)).toThrow('Event not found');
        expect(eventsModel.updateEvent).not.toHaveBeenCalled();
    });

    it('Should throw 403 if another organizer tries to update it', () => {
        eventsModel.findEventById.mockReturnValue(makeEvent());

        expect(() => updateEvent(1, eventData, 2)).toThrow('You can only update your own events');
        expect(eventsModel.updateEvent).not.toHaveBeenCalled();
    });
});

describe('deleteEvent', () => {
    it('Should delete the event for its organizer', () => {
        eventsModel.findEventById.mockReturnValue(makeEvent());

        deleteEvent(1, 1);

        expect(eventsModel.deleteEvent).toHaveBeenCalledWith(1);
    });

    it('Should throw 404 if the event does not exist', () => {
        eventsModel.findEventById.mockReturnValue(undefined);

        expect(() => deleteEvent(99, 1)).toThrow('Event not found');
    });

    it('Should throw 403 if another organizer tries to delete it', () => {
        eventsModel.findEventById.mockReturnValue(makeEvent());

        expect(() => deleteEvent(1, 2)).toThrow('You can only delete your own events');
        expect(eventsModel.deleteEvent).not.toHaveBeenCalled();
    });
});

describe('registerForEvent', () => {
    const user = { id: 5, name: 'Ravi', email: 'ravi@test.com' };

    it('Should add the user and send a confirmation email', async () => {
        eventsModel.findEventById.mockReturnValue(makeEvent());
        usersModel.findUserById.mockReturnValue(user);
        sendEmail.mockResolvedValue();

        await registerForEvent(1, 5);

        expect(eventsModel.addParticipant).toHaveBeenCalledWith(1, 5);
        expect(sendEmail).toHaveBeenCalledTimes(1);
        expect(sendEmail.mock.calls[0][0]).toBe('ravi@test.com');
    });

    it('Should throw 404 if the event does not exist', async () => {
        eventsModel.findEventById.mockReturnValue(undefined);

        await expect(registerForEvent(99, 5)).rejects.toMatchObject({ status: 404 });
        expect(sendEmail).not.toHaveBeenCalled();
    });

    it('Should throw 404 if the user does not exist', async () => {
        eventsModel.findEventById.mockReturnValue(makeEvent());
        usersModel.findUserById.mockReturnValue(undefined);

        await expect(registerForEvent(1, 5)).rejects.toMatchObject({ status: 404, message: 'User not found' });
    });

    it('Should throw 409 if the user is already registered', async () => {
        const event = makeEvent();
        event.participants = [5];
        eventsModel.findEventById.mockReturnValue(event);
        usersModel.findUserById.mockReturnValue(user);

        await expect(registerForEvent(1, 5)).rejects.toMatchObject({ status: 409 });
        expect(eventsModel.addParticipant).not.toHaveBeenCalled();
    });

    it('Should still register the user if the email fails', async () => {
        eventsModel.findEventById.mockReturnValue(makeEvent());
        usersModel.findUserById.mockReturnValue(user);
        sendEmail.mockRejectedValue(new Error('mail server down'));
        const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        await expect(registerForEvent(1, 5)).resolves.toBeDefined();
        expect(eventsModel.addParticipant).toHaveBeenCalledWith(1, 5);

        errorSpy.mockRestore();
    });
});

describe('getMyRegistrations', () => {
    it('Should return the events the user registered for', () => {
        eventsModel.getEventsByParticipant.mockReturnValue([makeEvent()]);

        expect(getMyRegistrations(5)).toEqual([makeEvent()]);
        expect(eventsModel.getEventsByParticipant).toHaveBeenCalledWith(5);
    });
});

describe('cancelRegistration', () => {
    it('Should remove the user from the event', () => {
        const event = makeEvent();
        event.participants = [5];
        eventsModel.findEventById.mockReturnValue(event);

        cancelRegistration(1, 5);

        expect(eventsModel.removeParticipant).toHaveBeenCalledWith(1, 5);
    });

    it('Should throw 404 if the event does not exist', () => {
        eventsModel.findEventById.mockReturnValue(undefined);

        expect(() => cancelRegistration(99, 5)).toThrow('Event not found');
    });

    it('Should throw 404 if the user is not registered', () => {
        eventsModel.findEventById.mockReturnValue(makeEvent());

        expect(() => cancelRegistration(1, 5)).toThrow('You are not registered for this event');
        expect(eventsModel.removeParticipant).not.toHaveBeenCalled();
    });
});
