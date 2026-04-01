// Score routes are available to logged-in users. Controllers decide whether the
// current user may manage only their own scores or any score as an admin.
const express = require('express');
const router = express.Router();
const scoreController = require('../controllers/score-controller');
const { isAuthenticated } = require('../middleware/auth-middleware');

// The same route set supports both player self-service and admin oversight.
router.get('/scores', isAuthenticated, scoreController.getAllScores);
router.get('/scores/add', isAuthenticated, scoreController.showAddScoreForm);
router.post('/scores/add', isAuthenticated, scoreController.createScore);
router.get('/scores/edit/:id', isAuthenticated, scoreController.showEditScoreForm);
router.post('/scores/edit/:id', isAuthenticated, scoreController.updateScore);
router.post('/scores/delete/:id', isAuthenticated, scoreController.deleteScore);

module.exports = router;
