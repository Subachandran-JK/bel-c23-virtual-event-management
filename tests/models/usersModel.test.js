const usersModel = require('../../src/models/usersModel');

describe('usersModel', () => {
    it('Should add users with increasing ids', () => {
        const first = usersModel.addUser({ name: 'Asha', email: 'asha@test.com' });
        const second = usersModel.addUser({ name: 'Ravi', email: 'ravi@test.com' });

        expect(first.id).toBe(1);
        expect(second.id).toBe(2);
    });

    it('Should find a user by email and by id', () => {
        expect(usersModel.findUserByEmail('ravi@test.com').id).toBe(2);
        expect(usersModel.findUserById(1).name).toBe('Asha');
    });

    it('Should return undefined for an unknown user', () => {
        expect(usersModel.findUserByEmail('nobody@test.com')).toBeUndefined();
        expect(usersModel.findUserById(99)).toBeUndefined();
    });
});
