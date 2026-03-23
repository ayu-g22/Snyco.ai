const express = require("express");
const { googleAuthURL, googleCallback } = require("../controllers/googleController");

const router = express.Router();

router.get("/google/auth", googleAuthURL);
router.get("/google/callback", googleCallback);

module.exports = router;
