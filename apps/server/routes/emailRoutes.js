const express = require('express');
const authController = require('../controllers/authController');
const emailController = require('../controllers/emailController');

const router = express.Router();

router.get('/list', emailController.getRecentEmails);

router.post('/summarize', emailController.summarizeEmail);
router.post('/save-reply', emailController.saveGeneratedReply);
router.post('/draft-reply', emailController.draftReply);

// 👇 ADD THIS LINE
router.get('/saved-reply/:emailId', emailController.getSavedReply);

module.exports = router;