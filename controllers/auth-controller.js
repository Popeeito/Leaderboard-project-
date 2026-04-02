const Player = require('../models/player-model');
const PlayerReview = require('../models/player-review-model');
const bcrypt = require('bcrypt');
const { getReviewee, getAverageRating } = require('./review-controller');

// Simple in-memory session store (for demonstration purposes)
// In a real application, you would use express-session or similar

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

        const match = await bcrypt.compare(password, player.password)

        if (!match) {
            return res.render('login', { error: 'Invalid username or password.' });
        }

        // Set current user
        req.session.user = {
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
    req.session.destroy(() => {
    res.redirect('/login')});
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
        const encryptedPassword = await bcrypt.hash(password,10)
        // Create the player
        await Player.create({
            username: username,
            email: email,
            password: encryptedPassword,
            role: 'player'
        });

        res.redirect('/login');
    } catch (error) {
        //error code 11000 means duplicate key in mongoDB
        if (error.code === 11000) {
            return res.render('register', { error: 'Username or email already exists.' });
        }
        res.render('register', { error: 'Registration failed: ' + error.message });
    }
}

// GET - Show current account
async function showAccount(req, res) {
    try {
        const player = await Player.findOne({ _id: req.session.user.id });
        if (!player) {
            return req.session.destroy(() => res.redirect('/login'));
        }
        const reviews = await getReviewee(req.session.user.username);
        const averageRating = await getAverageRating(req.session.user.username);
        res.render('account', { player, reviews: reviews.reverse() || [], averageRating, error: null });
    } catch (error) {
        res.render('account', { player: null, reviews: [], averageRating: null, error: 'Failed to load account: ' + error.message });
    }
}

// GET - Show edit account form
async function showEditAccountForm(req, res) {
    try {
        const player = await Player.findOne({ _id: req.session.user.id });

        if (!player) {
            return req.session.destroy(() => {
            res.redirect('/login');
    });
        }

        res.render('edit-account', { player: player, error: null });
    } catch (error) {
        res.render('edit-account', { player: null, error: 'Failed to load account: ' + error.message });
    }
}

// POST - Update current account
async function updateAccount(req, res) {
    try {
        const { username, email, password, confirmPassword } = req.body;
        const player = await Player.findOne({ _id: req.session.user.id });

        if (!player) {
            return req.session.destroy(() => {
            res.redirect('/login')});
        }

        if (!username || !email || !password || !confirmPassword) {
            return res.render('edit-account', { player: player, error: 'All fields are required.' });
        }

        if (password !== confirmPassword) {
            return res.render('edit-account', { player: player, error: 'Passwords do not match.' });
        }

        if (password.length < 6) {
            return res.render('edit-account', { player: player, error: 'Password must be at least 6 characters.' });
        }

        if (username.length < 3 || username.length > 20) {
            return res.render('edit-account', { player: player, error: 'Username must be between 3 and 20 characters.' });
        }

        if (!email.includes('@')) {
            return res.render('edit-account', { player: player, error: 'Please enter a valid email address.' });
        }

        const encryptedPassword = await bcrypt.hash(password,10)
        await Player.updateOne(
            { _id: req.session.user.id },
            { username: username, email: email, password: encryptedPassword}
        );

        req.session.user = {
            id: req.session.user.id,
            username: username,
            role: player.role
        };

        res.redirect('/account');
    } catch (error) {
        const player = await Player.findOne({ _id: req.session.user.id });

        if (error.code === 11000) {
            return res.render('edit-account', { player: player, error: 'Username or email already exists.' });
        }

        res.render('edit-account', { player: player, error: 'Failed to update account: ' + error.message });
    }
}

// POST - Delete current account
async function deleteAccount(req, res) {
    try {
        const currentPlayer = await Player.findOne({ _id: req.session.user.id });
        req.session.destroy(() => {
            res.redirect('/login')
        });
        await currentPlayer.deleteOne();
    } catch (error) {
        res.redirect('/account');
    }
}
// GET - View Other Player Account
async function viewPlayerAccount(req, res) {
    const playerName = req.params.username;
    console.log("viewing " + playerName);
    const currentUsername = req.session.user.username;
    const currentUser = req.session.user;

    if (playerName === currentUsername) return res.redirect('/account');

    try {
        const player = await Player.findOne({ username: playerName });
        if (!player) {
            return res.render('view-account', { player: null, error: 'Failed to find account.', reviews: [], averageRating: null, currentUser });
        }

        // Increment view count
        await Player.updateOne(
            { username: playerName },
            { views: player.views + 1 }   
        );

        const reviews = await getReviewee(playerName);
        const averageRating = await getAverageRating(playerName);
        res.render('view-account', { player, reviews: reviews.reverse() || [], averageRating, error: null, currentUser });
    } catch (error) {
        res.render('view-account', { player: null, error: 'Failed to load account: ' + error.message, reviews: [], averageRating: null, currentUser });
    }
}

// Middleware: check if user is logged in
function isAuthenticated(req, res, next) {
    if (req.session.user) {
        next();
    } else {
        res.redirect('/login');
    }
}

// Middleware: check if user is admin
function isAdmin(req, res, next) {
    if (req.session.user && req.session.user.role === 'admin') {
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
function getCurrentUser(req) {
    return req.session.user;
}

module.exports = {
    showLoginForm,
    login,
    logout,
    showRegisterForm,
    register,
    showAccount,
    showEditAccountForm,
    updateAccount,
    deleteAccount,
    isAuthenticated,
    isAdmin,
    getCurrentUser,
    viewPlayerAccount
};
