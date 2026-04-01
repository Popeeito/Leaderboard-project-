// Authentication and account controller. This file handles public auth flows,
// current-user account pages, and profile views for other players.
const Player = require('../models/player-model');
const bcrypt = require('bcrypt');
const Score = require('../models/score-model');
const { getReviewee, getAverageRating } = require('./review-controller');

// View-model helpers keep form re-renders consistent after validation failures.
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

// The account page always includes the current player's reviews and average rating.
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

// Viewing another profile uses a different template and review form state.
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

function showLoginForm(req, res) {
    res.render('login', buildLoginViewModel());
}

// Login validates credentials, then stores the minimum identity data in the session.
async function login(req, res) {
    try {
        const { username, password } = req.body;
        const formData = { username: username || '' };

        // Preserve the typed username so the user does not need to re-enter it.
        if (!username || !password) {
            return res.render('login', buildLoginViewModel({
                error: 'Username and password are required.',
                formData
            }));
        }

        const player = await Player.findOne({ username: username });

        if (!player) {
            return res.render('login', buildLoginViewModel({
                error: 'Invalid username or password.',
                formData
            }));
        }

        // Compare the submitted password with the stored hashed password.
        const match = await bcrypt.compare(password, player.password);

        if (!match) {
            return res.render('login', buildLoginViewModel({
                error: 'Invalid username or password.',
                formData
            }));
        }

        // Only store the fields the rest of the app needs across requests.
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

function logout(req, res) {
    req.session.destroy(() => {
        res.redirect('/login');
    });
}

function showRegisterForm(req, res) {
    res.render('register', buildRegisterViewModel());
}

// Registration creates a player account after basic server-side validation.
async function register(req, res) {
    try {
        const { username, email, password, confirmPassword } = req.body;
        const formData = {
            username: username || '',
            email: email || ''
        };

        if (!username || !email || !password || !confirmPassword) {
            return res.render('register', buildRegisterViewModel({
                error: 'All fields are required.',
                formData
            }));
        }

        if (password !== confirmPassword) {
            return res.render('register', buildRegisterViewModel({
                error: 'Passwords do not match.',
                formData
            }));
        }

        if (password.length < 6) {
            return res.render('register', buildRegisterViewModel({
                error: 'Password must be at least 6 characters.',
                formData
            }));
        }

        if (username.length < 3 || username.length > 20) {
            return res.render('register', buildRegisterViewModel({
                error: 'Username must be between 3 and 20 characters.',
                formData
            }));
        }

        if (!email.includes('@')) {
            return res.render('register', buildRegisterViewModel({
                error: 'Please enter a valid email address.',
                formData
            }));
        }
        const encryptedPassword = await bcrypt.hash(password, 10);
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

// Account pages depend on a valid session user that still exists in the database.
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

// The edit form starts from stored values and leaves password fields blank.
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

// Updating the account also refreshes the session username if it changes.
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
                res.redirect('/login');
            });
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

        const encryptedPassword = await bcrypt.hash(password, 10);
        await Player.updateOne(
            { _id: req.session.user.id },
            { username: username, email: email, password: encryptedPassword }
        );

        // Keep later requests consistent with the newly updated account data.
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

// Accounts cannot be deleted while score history still points at them.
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
            res.redirect('/login');
        });
    } catch (error) {
        return renderAccountPage(res, req.session.user, {
            error: 'Failed to delete account: ' + error.message
        });
    }
}

// Viewing another account reuses the account-style data and tracks profile visits.
async function viewPlayerAccount(req, res) {
    const playerName = req.params.username;
    const currentUser = req.session.user.username;

    if (playerName === currentUser) {
        return res.redirect('/account');
    }

    try {
        const player = await Player.findOne({ username: playerName });
        if (!player) {
            return renderViewAccountPage(res, req.session.user, playerName, {
                error: 'Failed to find account.',
            });
        }

        // Views are recorded here because this is the point where a profile is visited.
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

// Small helper used by other controllers that need the current session user.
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
