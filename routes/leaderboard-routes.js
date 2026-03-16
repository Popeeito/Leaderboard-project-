const express = require("express");

const router = express.Router();

// Controller 
const leaderboardController = require("../controllers/leaderboard-controllers");

// Routed Go Below Here

// PUBLC DISPLAY
router.get("/leaderboard", leaderboardController.showLeaderboard);

// ADDING PLAYER
router.get("/add-player", leaderboardController.showAddForm);
router.post("/add-player", leaderboardController.addPlayer);

module.exports = router;