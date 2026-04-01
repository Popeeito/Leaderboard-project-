// Player management routes support admin CRUD over user accounts. Regular
// players manage only their own profile through auth-routes.js.
const express = require('express');
const router = express.Router();
const playerController = require('../controllers/player-controller');
const { isAuthenticated, isAdmin } = require('../middleware/auth-middleware');

// These routes are protected twice: first by login, then by admin role.
router.get('/players', isAuthenticated, isAdmin, playerController.getAllPlayers);
router.get('/players/add', isAuthenticated, isAdmin, playerController.showAddPlayerForm);
router.post('/players/add', isAuthenticated, isAdmin, playerController.createPlayer);
router.get('/players/edit/:id', isAuthenticated, isAdmin, playerController.showEditPlayerForm);
router.post('/players/edit/:id', isAuthenticated, isAdmin, playerController.updatePlayer);
router.post('/players/delete/:id', isAuthenticated, isAdmin, playerController.deletePlayer);

module.exports = router;
