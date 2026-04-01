const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review-controller');
const authController = require('../controllers/auth-controller');
const { isAuthenticated } = require('../controllers/auth-controller');

router.post('/review', isAuthenticated, reviewController.createReview)

router.post('/review/delete/:id', isAuthenticated, reviewController.deleteReview)

router.get('/review/edit/:id', isAuthenticated, reviewController.showEditReviewForm)

router.post('/review/edit/:id', isAuthenticated, reviewController.editReview)

module.exports = router;