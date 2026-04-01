// Game comments are only available to logged-in users because each comment is
// tied to the current session user.
const express = require('express');
const router = express.Router();
const gameCommentController = require('../controllers/game-comment-controller');
const { isAuthenticated } = require('../middleware/auth-middleware');

// List and create comments within the context of a specific game.
router.get('/games/:id/comments', isAuthenticated, gameCommentController.showGameComments);
router.post('/games/:id/comments', isAuthenticated, gameCommentController.createGameComment);

// Editing and deletion operate on an existing comment id.
router.get('/games/comments/edit/:commentId', isAuthenticated, gameCommentController.showEditGameCommentForm);
router.post('/games/comments/edit/:commentId', isAuthenticated, gameCommentController.updateGameComment);
router.post('/games/comments/delete/:commentId', isAuthenticated, gameCommentController.deleteGameComment);

module.exports = router;
