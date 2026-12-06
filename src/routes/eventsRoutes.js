const express = require('express');
const { isAuthorized } = require('../middleware/authMiddleware');
const { getEvents } = require('../controller/eventsController');

const router = express.Router();

// every events route needs a logged in user
router.use(isAuthorized);

router.get('/', (req, res) => {
    res.json(getEvents());
});

module.exports = router;
