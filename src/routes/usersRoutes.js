const express = require('express');
const { registerUser } = require('../controller/usersController');

const router = express.Router();

router.post('/register', async (req, res) => {
    const user = await registerUser(req.body);
    res.status(201).json(user);
});

module.exports = router;
