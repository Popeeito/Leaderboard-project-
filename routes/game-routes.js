const express = require('express');
const router = express.Router();
const gameController = require('../controllers/game-controller');
const { isAuthenticated, isAdmin } = require('../controllers/auth-controller');

// GET - Show all games (admin only)
router.get('/games', isAuthenticated, isAdmin, gameController.getAllGames);

// GET - Show add game form (admin only)
router.get('/games/add', isAuthenticated, isAdmin, gameController.showAddGameForm);

// POST - Create a new game (admin only)
router.post('/games/add', isAuthenticated, isAdmin, gameController.createGame);

// GET - Show edit game form (admin only)
router.get('/games/edit/:id', isAuthenticated, isAdmin, gameController.showEditGameForm);

// POST - Update a game (admin only)
router.post('/games/edit/:id', isAuthenticated, isAdmin, gameController.updateGame);

// POST - Delete a game (admin only)
router.post('/games/delete/:id', isAuthenticated, isAdmin, gameController.deleteGame);

module.exports = router;
