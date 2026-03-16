const express = require("express");

const router = express.Router();

// Controller 
const leaderboardController = require("../controllers/leaderboard-controllers");

// Routed Go Below Here

// PUBLC DISPLAY
router.get("/leaderboard", leaderboardController.showLeaderboard);

// ADMIN AUTHENTICATION
router.get("/admin-authentication", leaderboardController.showAuthenticationForm);
router.post("/admin-authentication", leaderboardController.checkAuthentication);

// ADDING PLAYER
router.get("/add-player", leaderboardController.showAddForm);
router.post("/add-player", leaderboardController.addPlayer);

module.exports = router;