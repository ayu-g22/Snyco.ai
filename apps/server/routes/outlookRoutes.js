const express = require('express');
const { getAuthURL, callback } = require('../controllers/outlookController');

const router = express.Router();

router.get('/auth', getAuthURL);
router.get('/callback', callback);

module.exports = router;
