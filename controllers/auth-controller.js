const Player = require('../models/player-model');
const bcrypt = require('bcrypt');
const Score = require('../models/score-model');
const { getReviewee, getAverageRating } = require('./review-controller');

function buildLoginViewModel(overrides = {}) {
    return {
        error: null,
        formData: {
            username: ''
        },
        ...overrides
    };
}

function buildRegisterViewModel(overrides = {}) {
    return {
        error: null,
        formData: {
            username: '',
            email: ''
        },
        ...overrides
    };
}

function buildEditAccountViewModel(player, overrides = {}) {
    return {
        player,
        error: null,
        formData: {
            username: player?.username || '',
            email: player?.email || '',
            password: '',
            confirmPassword: ''
        },
        ...overrides
    };
}

async function renderAccountPage(res, sessionUser, overrides = {}) {
    const player = await Player.findOne({ _id: sessionUser.id });

    if (!player) {
        return res.render('account', {
            player: null,
            reviews: [],
            averageRating: null,
            currentUserId: String(sessionUser.id),
            currentUser: sessionUser.username,
            currentRole: sessionUser.role,
            error: overrides.error || 'Account not found.'
        });
    }

    const reviews = await getReviewee(player);
    const averageRating = await getAverageRating(player);

    return res.render('account', {
        player,
        reviews,
        averageRating,
        currentUserId: String(sessionUser.id),
        currentUser: sessionUser.username,
        currentRole: sessionUser.role,
        error: null,
        ...overrides
    });
}

async function renderViewAccountPage(res, sessionUser, playerName, overrides = {}) {
    const player = await Player.findOne({ username: playerName });

    if (!player) {
        return res.render('view-account', {
            player: null,
            reviews: [],
            averageRating: null,
            currentUserId: String(sessionUser.id),
            currentUser: sessionUser.username,
            currentRole: sessionUser.role,
            reviewError: null,
            reviewFormData: {
                rating: '',
                comments: ''
            },
            error: overrides.error || 'Failed to find account.',
            ...overrides
        });
    }

    const reviews = await getReviewee(player);
    const averageRating = await getAverageRating(player);

    return res.render('view-account', {
        player,
        reviews,
        averageRating,
        currentUserId: String(sessionUser.id),
        currentUser: sessionUser.username,
        currentRole: sessionUser.role,
        reviewError: null,
        reviewFormData: {
            rating: '',
            comments: ''
        },
        error: null,
        ...overrides
    });
}

// GET - Show login form
function showLoginForm(req, res) {
    res.render('login', buildLoginViewModel());
}

// POST - Handle login
async function login(req, res) {
    try {
        const { username, password } = req.body;
        const formData = { username: username || '' };

        // Validation: check all fields are provided
        if (!username || !password) {
            return res.render('login', buildLoginViewModel({
                error: 'Username and password are required.',
                formData
            }));
        }

        // Find the player by username
        const player = await Player.findOne({ username: username });

        if (!player) {
            return res.render('login', buildLoginViewModel({
                error: 'Invalid username or password.',
                formData
            }));
        }

        // Check password (plain text comparison for simplicity as taught in class)

        const match = await bcrypt.compare(password, player.password)

        if (!match) {
            return res.render('login', buildLoginViewModel({
                error: 'Invalid username or password.',
                formData
            }));
        }

        // Set current user
        req.session.user = {
            id: player._id,
            username: player.username,
            role: player.role
        };

        res.redirect('/leaderboard');
    } catch (error) {
        res.render('login', buildLoginViewModel({
            error: 'Login failed: ' + error.message,
            formData: {
                username: req.body.username || ''
            }
        }));
    }
}

// GET - Handle logout
function logout(req, res) {
    req.session.destroy(() => {
    res.redirect('/login')});
    }

// GET - Show register form
function showRegisterForm(req, res) {
    res.render('register', buildRegisterViewModel());
}

// POST - Handle registration
async function register(req, res) {
    try {
        const { username, email, password, confirmPassword } = req.body;
        const formData = {
            username: username || '',
            email: email || ''
        };

        // Validation: check all fields
        if (!username || !email || !password || !confirmPassword) {
            return res.render('register', buildRegisterViewModel({
                error: 'All fields are required.',
                formData
            }));
        }

        // Validation: check password match
        if (password !== confirmPassword) {
            return res.render('register', buildRegisterViewModel({
                error: 'Passwords do not match.',
                formData
            }));
        }

        // Validation: check password length
        if (password.length < 6) {
            return res.render('register', buildRegisterViewModel({
                error: 'Password must be at least 6 characters.',
                formData
            }));
        }

        // Validation: check username length
        if (username.length < 3 || username.length > 20) {
            return res.render('register', buildRegisterViewModel({
                error: 'Username must be between 3 and 20 characters.',
                formData
            }));
        }

        // Validation: check email format
        if (!email.includes('@')) {
            return res.render('register', buildRegisterViewModel({
                error: 'Please enter a valid email address.',
                formData
            }));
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
        if (error.code === 11000) {
            return res.render('register', buildRegisterViewModel({
                error: 'Username or email already exists.',
                formData: {
                    username: req.body.username || '',
                    email: req.body.email || ''
                }
            }));
        }
        res.render('register', buildRegisterViewModel({
            error: 'Registration failed: ' + error.message,
            formData: {
                username: req.body.username || '',
                email: req.body.email || ''
            }
        }));
    }
}

// GET - Show current account
async function showAccount(req, res) {
    try {
        const player = await Player.findOne({ _id: req.session.user.id });
        if (!player) {
            return req.session.destroy(() => res.redirect('/login'));
        }

        return renderAccountPage(res, req.session.user);
    } catch (error) {
        return renderAccountPage(res, req.session.user, {
            error: 'Failed to load account: ' + error.message
        });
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

        res.render('edit-account', buildEditAccountViewModel(player));
    } catch (error) {
        res.render('edit-account', {
            player: null,
            error: 'Failed to load account: ' + error.message,
            formData: {
                username: '',
                email: '',
                password: '',
                confirmPassword: ''
            }
        });
    }
}

// POST - Update current account
async function updateAccount(req, res) {
    try {
        const { username, email, password, confirmPassword } = req.body;
        const player = await Player.findOne({ _id: req.session.user.id });
        const formData = {
            username: username || '',
            email: email || '',
            password: password || '',
            confirmPassword: confirmPassword || ''
        };

        if (!player) {
            return req.session.destroy(() => {
            res.redirect('/login')});
        }

        if (!username || !email || !password || !confirmPassword) {
            return res.render('edit-account', buildEditAccountViewModel(player, {
                error: 'All fields are required.',
                formData
            }));
        }

        if (password !== confirmPassword) {
            return res.render('edit-account', buildEditAccountViewModel(player, {
                error: 'Passwords do not match.',
                formData
            }));
        }

        if (password.length < 6) {
            return res.render('edit-account', buildEditAccountViewModel(player, {
                error: 'Password must be at least 6 characters.',
                formData
            }));
        }

        if (username.length < 3 || username.length > 20) {
            return res.render('edit-account', buildEditAccountViewModel(player, {
                error: 'Username must be between 3 and 20 characters.',
                formData
            }));
        }

        if (!email.includes('@')) {
            return res.render('edit-account', buildEditAccountViewModel(player, {
                error: 'Please enter a valid email address.',
                formData
            }));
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
            return res.render('edit-account', buildEditAccountViewModel(player, {
                error: 'Username or email already exists.',
                formData: {
                    username: req.body.username || '',
                    email: req.body.email || '',
                    password: req.body.password || '',
                    confirmPassword: req.body.confirmPassword || ''
                }
            }));
        }

        res.render('edit-account', buildEditAccountViewModel(player, {
            error: 'Failed to update account: ' + error.message,
            formData: {
                username: req.body.username || '',
                email: req.body.email || '',
                password: req.body.password || '',
                confirmPassword: req.body.confirmPassword || ''
            }
        }));
    }
}

// POST - Delete current account
async function deleteAccount(req, res) {
    try {
        const player = await Player.findOne({ _id: req.session.user.id });

        if (!player) {
            return req.session.destroy(() => {
                res.redirect('/login');
            });
        }

        const linkedScores = await Score.countDocuments({ playerId: player._id });
        if (linkedScores > 0) {
            return renderAccountPage(res, req.session.user, {
                error: 'Cannot delete your account because score records are still linked to it.'
            });
        }

        await player.deleteOne();
        req.session.destroy(() => {
            res.redirect('/login')
        });
    } catch (error) {
        return renderAccountPage(res, req.session.user, {
            error: 'Failed to delete account: ' + error.message
        });
    }
}
// GET - View Other Player Account
async function viewPlayerAccount(req, res) {
    const playerName = req.params.username;
    const currentUser = req.session.user.username;

    if (playerName === currentUser) return res.redirect('/account');

    try {
        const player = await Player.findOne({ username: playerName });
        if (!player) {
            return renderViewAccountPage(res, req.session.user, playerName, {
                error: 'Failed to find account.',
            });
        }

        // Increment view count
        await Player.updateOne(
            { username: playerName },
            { views: player.views + 1 }   
        );

        return renderViewAccountPage(res, req.session.user, playerName);
    } catch (error) {
        return renderViewAccountPage(res, req.session.user, playerName, {
            error: 'Failed to load account: ' + error.message,
        });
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
    getCurrentUser,
    viewPlayerAccount
};
