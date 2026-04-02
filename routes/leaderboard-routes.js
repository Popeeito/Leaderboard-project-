const express = require('express');
const router = express.Router();
const leaderboardController = require('../controllers/leaderboard-controller');
const { isAuthenticated, isAdmin } = require('../controllers/auth-controller');

// GET - Show leaderboard (public access)
router.get('/leaderboard', leaderboardController.showLeaderboard);

module.exports = router;
