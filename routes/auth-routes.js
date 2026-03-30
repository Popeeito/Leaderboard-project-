const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth-controller');
const { isAuthenticated } = require('../controllers/auth-controller');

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

// GET - Show current account
router.get('/account', isAuthenticated, authController.showAccount);

// GET - Show edit account form
router.get('/account/edit', isAuthenticated, authController.showEditAccountForm);

// POST - Update current account
router.post('/account/edit', isAuthenticated, authController.updateAccount);

// POST - Delete current account
router.post('/account/delete', isAuthenticated, authController.deleteAccount);

// GET - Show Player Account
router.get('/view-account/:username', isAuthenticated, authController.viewPlayerAccount)

module.exports = router;
