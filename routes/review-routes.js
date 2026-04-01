// Review routes allow logged-in players to create, edit, and delete profile reviews.
const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review-controller');
const { isAuthenticated } = require('../middleware/auth-middleware');

router.post('/review', isAuthenticated, reviewController.createReview);

router.post('/review/delete/:id', isAuthenticated, reviewController.deleteReview);

router.get('/review/edit/:id', isAuthenticated, reviewController.showEditReviewForm);

router.post('/review/edit/:id', isAuthenticated, reviewController.editReview);

module.exports = router;
