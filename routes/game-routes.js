// Game management is reserved for admins because games define the master list
// used throughout score entry and leaderboard displays.
const express = require('express');
const router = express.Router();
const gameController = require('../controllers/game-controller');
const { isAuthenticated, isAdmin } = require('../middleware/auth-middleware');

// Every route in this module requires both a valid session and admin role.
router.get('/games', isAuthenticated, isAdmin, gameController.getAllGames);
router.get('/games/add', isAuthenticated, isAdmin, gameController.showAddGameForm);
router.post('/games/add', isAuthenticated, isAdmin, gameController.createGame);
router.get('/games/edit/:id', isAuthenticated, isAdmin, gameController.showEditGameForm);
router.post('/games/edit/:id', isAuthenticated, isAdmin, gameController.updateGame);
router.post('/games/delete/:id', isAuthenticated, isAdmin, gameController.deleteGame);

module.exports = router;
