const express = require('express');
const router = express.Router();
const playerController = require('../controllers/player-controller');
const { isAuthenticated, isAdmin } = require('../controllers/auth-controller');

// GET - Show all players (admin only)
router.get('/players', isAuthenticated, isAdmin, playerController.getAllPlayers);

// GET - Show add player form (admin only)
router.get('/players/add', isAuthenticated, isAdmin, playerController.showAddPlayerForm);

// POST - Create a new player (admin only)
router.post('/players/add', isAuthenticated, isAdmin, playerController.createPlayer);

// GET - Show edit player form (admin only)
router.get('/players/edit/:id', isAuthenticated, isAdmin, playerController.showEditPlayerForm);

// POST - Update a player (admin only)
router.post('/players/edit/:id', isAuthenticated, isAdmin, playerController.updatePlayer);

// POST - Delete a player (admin only)
router.post('/players/delete/:id', isAuthenticated, isAdmin, playerController.deletePlayer);

// GET - Show Public Account
router.get('/public-account/:username', playerController.showPublicAccount)

module.exports = router;
