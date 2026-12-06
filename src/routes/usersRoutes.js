const express = require('express');
const { registerUser, loginUser } = require('../controller/usersController');
const { validateRegister, validateLogin } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/register', validateRegister, async (req, res) => {
    const user = await registerUser(req.body);
    res.status(201).json(user);
});

router.post('/login', validateLogin, async (req, res) => {
    const token = await loginUser(req.body);
    res.json({ token });
});

module.exports = router;
