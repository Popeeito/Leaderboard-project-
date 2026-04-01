// Authentication routes handle login/registration plus profile pages for the
// current user and other players.
const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth-controller');
const { isAuthenticated } = require('../middleware/auth-middleware');

// Public entry points.
router.get('/login', authController.showLoginForm);
router.post('/login', authController.login);
router.get('/logout', authController.logout);
router.get('/register', authController.showRegisterForm);
router.post('/register', authController.register);

// Account pages require an existing session before the controller can run.
router.get('/account', isAuthenticated, authController.showAccount);
router.get('/account/edit', isAuthenticated, authController.showEditAccountForm);
router.post('/account/edit', isAuthenticated, authController.updateAccount);
router.post('/account/delete', isAuthenticated, authController.deleteAccount);
router.get('/view-account/:username', isAuthenticated, authController.viewPlayerAccount);

module.exports = router;
