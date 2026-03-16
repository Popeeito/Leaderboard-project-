const Player = require('../models/player-model');

// Simple in-memory session store (for demonstration purposes)
// In a real application, you would use express-session or similar
let currentUser = null;

// GET - Show login form
function showLoginForm(req, res) {
    res.render('login', { error: null });
}

// POST - Handle login
async function login(req, res) {
    try {
        const { username, password } = req.body;

        // Validation: check all fields are provided
        if (!username || !password) {
            return res.render('login', { error: 'Username and password are required.' });
        }

        // Find the player by username
        const player = await Player.findOne({ username: username });

        if (!player) {
            return res.render('login', { error: 'Invalid username or password.' });
        }

        // Check password (plain text comparison for simplicity as taught in class)
        if (player.password !== password) {
            return res.render('login', { error: 'Invalid username or password.' });
        }

        // Set current user
        currentUser = {
            id: player._id,
            username: player.username,
            role: player.role
        };

        res.redirect('/leaderboard');
    } catch (error) {
        res.render('login', { error: 'Login failed: ' + error.message });
    }
}

// GET - Handle logout
function logout(req, res) {
    currentUser = null;
    res.redirect('/login');
}

// GET - Show register form
function showRegisterForm(req, res) {
    res.render('register', { error: null });
}

// POST - Handle registration
async function register(req, res) {
    try {
        const { username, email, password, confirmPassword } = req.body;

        // Validation: check all fields
        if (!username || !email || !password || !confirmPassword) {
            return res.render('register', { error: 'All fields are required.' });
        }

        // Validation: check password match
        if (password !== confirmPassword) {
            return res.render('register', { error: 'Passwords do not match.' });
        }

        // Validation: check password length
        if (password.length < 6) {
            return res.render('register', { error: 'Password must be at least 6 characters.' });
        }

        // Validation: check username length
        if (username.length < 3 || username.length > 20) {
            return res.render('register', { error: 'Username must be between 3 and 20 characters.' });
        }

        // Validation: check email format
        if (!email.includes('@')) {
            return res.render('register', { error: 'Please enter a valid email address.' });
        }

        // Create the player
        await Player.create({
            username: username,
            email: email,
            password: password,
            role: 'player'
        });

        res.redirect('/login');
    } catch (error) {
        if (error.code === 11000) {
            return res.render('register', { error: 'Username or email already exists.' });
        }
        res.render('register', { error: 'Registration failed: ' + error.message });
    }
}

// Middleware: check if user is logged in
function isAuthenticated(req, res, next) {
    if (currentUser) {
        req.currentUser = currentUser;
        next();
    } else {
        res.redirect('/login');
    }
}

// Middleware: check if user is admin
function isAdmin(req, res, next) {
    if (currentUser && currentUser.role === 'admin') {
        req.currentUser = currentUser;
        next();
    } else {
        res.send(`
            <h2>Access Denied</h2>
            <p>You do not have permission to access this page. Admin role is required.</p>
            <a href="/leaderboard">Back to Leaderboard</a>
        `);
    }
}

// Function to get current user (for use in other controllers)
function getCurrentUser() {
    return currentUser;
}

module.exports = {
    showLoginForm,
    login,
    logout,
    showRegisterForm,
    register,
    isAuthenticated,
    isAdmin,
    getCurrentUser
};
