// The leaderboard is intentionally public so visitors can view rankings without
// needing to register first.
const express = require('express');
const router = express.Router();
const leaderboardController = require('../controllers/leaderboard-controller');

router.get('/leaderboard', leaderboardController.showLeaderboard);

module.exports = router;
