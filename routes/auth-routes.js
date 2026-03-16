const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth-controller');

// GET - Show login form
router.get('/login', authController.showLoginForm);

// POST - Handle login
router.post('/login', authController.login);

// GET - Handle logout
router.get('/logout', authController.logout);

// GET - Show register form
router.get('/register', authController.showRegisterForm);

// POST - Handle registration
router.post('/register', authController.register);

module.exports = router;
