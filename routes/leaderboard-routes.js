const express = require('express');
const router = express.Router();
const leaderboardController = require('../controllers/leaderboard-controller');
const { isAuthenticated, isAdmin } = require('../controllers/auth-controller');

// GET - Show leaderboard (public access)
router.get('/leaderboard', leaderboardController.showLeaderboard);

// GET - Show all leaderboard entries (admin only)
// router.get('/leaderboard/manage', isAuthenticated, isAdmin, leaderboardController.getAllLeaderboardEntries);

// // GET - Show add leaderboard form (admin only)
// router.get('/leaderboard/add', isAuthenticated, isAdmin, leaderboardController.showAddLeaderboardForm);

// // POST - Create a new leaderboard entry (admin only)
// router.post('/leaderboard/add', isAuthenticated, isAdmin, leaderboardController.createLeaderboardEntry);

// // GET - Show edit leaderboard form (admin only)
// router.get('/leaderboard/edit/:id', isAuthenticated, isAdmin, leaderboardController.showEditLeaderboardForm);

// // POST - Update a leaderboard entry (admin only)
// router.post('/leaderboard/edit/:id', isAuthenticated, isAdmin, leaderboardController.updateLeaderboardEntry);

// // POST - Delete a leaderboard entry (admin only)
// router.post('/leaderboard/delete/:id', isAuthenticated, isAdmin, leaderboardController.deleteLeaderboardEntry);

module.exports = router;
