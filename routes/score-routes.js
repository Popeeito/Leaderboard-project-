const express = require('express');
const router = express.Router();
const scoreController = require('../controllers/score-controller');
const { isAuthenticated } = require('../controllers/auth-controller');

// show all scores 
router.get('/scores', isAuthenticated, scoreController.getAllScores);

// show add score form 
router.get('/scores/add', isAuthenticated, scoreController.showAddScoreForm);

//  create a new score 
router.post('/scores/add', isAuthenticated, scoreController.createScore);

//show edit score form 
router.get('/scores/edit/:id', isAuthenticated, scoreController.showEditScoreForm);

// update a score 
router.post('/scores/edit/:id', isAuthenticated, scoreController.updateScore);

// delete a score 
router.post('/scores/delete/:id', isAuthenticated, scoreController.deleteScore);

module.exports = router;
