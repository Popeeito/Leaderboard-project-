const express = require('express');
const router = express.Router();
const scoreController = require('../controllers/score-controller');
const { isAuthenticated } = require('../controllers/auth-controller');

// GET - Show all scores (must be logged in)
router.get('/scores', isAuthenticated, scoreController.getAllScores);

// GET - Show add score form (must be logged in)
router.get('/scores/add', isAuthenticated, scoreController.showAddScoreForm);

// POST - Create a new score (must be logged in)
router.post('/scores/add', isAuthenticated, scoreController.createScore);

// GET - Show edit score form (must be logged in)
router.get('/scores/edit/:id', isAuthenticated, scoreController.showEditScoreForm);

// POST - Update a score (must be logged in)
router.post('/scores/edit/:id', isAuthenticated, scoreController.updateScore);

// POST - Delete a score (must be logged in)
router.post('/scores/delete/:id', isAuthenticated, scoreController.deleteScore);

module.exports = router;
