// Admin-only player management controller. The current user edits their own
// profile through auth-controller.js, while this file manages overall accounts.
const Player = require('../models/player-model');
const bcrypt = require('bcrypt');
const Score = require('../models/score-model');

// View-model helpers keep form state consistent after validation errors.
function buildAddPlayerViewModel(overrides = {}) {
    return {
        error: null,
        formData: {
            username: '',
            email: ''
        },
        ...overrides
    };
}

function buildEditPlayerViewModel(overrides = {}) {
    return {
        player: null,
        error: null,
        formData: {
            username: '',
            email: ''
        },
        ...overrides
    };
}

// Central list renderer keeps player page responses consistent across success and error paths.
async function renderPlayersPage(res, overrides = {}) {
    try {
        const players = overrides.players || await Player.find();
        return res.render('players', {
            players,
            error: null,
            ...overrides
        });
    } catch (error) {
        return res.render('players', {
            players: [],
            error: overrides.error || 'Failed to retrieve players: ' + error.message
        });
    }
}

async function getAllPlayers(req, res) {
    return renderPlayersPage(res);
}

function showAddPlayerForm(req, res) {
    res.render('add-player', buildAddPlayerViewModel());
}

// Admin-created accounts follow the same validation rules as self-registration.
async function createPlayer(req, res) {
    try {
        const username = (req.body.username || '').trim();
        const email = (req.body.email || '').trim();
        const password = req.body.password || '';
        const formData = {
            username,
            email
        };

        if (!username || !email || !password) {
            return res.render('add-player', buildAddPlayerViewModel({
                error: 'All fields are required.',
                formData
            }));
        }

        if (username.length < 3 || username.length > 20) {
            return res.render('add-player', buildAddPlayerViewModel({
                error: 'Username must be between 3 and 20 characters.',
                formData
            }));
        }

        if (password.length < 6) {
            return res.render('add-player', buildAddPlayerViewModel({
                error: 'Password must be at least 6 characters.',
                formData
            }));
        }

        if (!email.includes('@')) {
            return res.render('add-player', buildAddPlayerViewModel({
                error: 'Please enter a valid email address.',
                formData
            }));
        }
        // Passwords are hashed before storage so the database never keeps plain text.
        const encryptedPassword = await bcrypt.hash(password, 10);

        await Player.create({
            username,
            email,
            password: encryptedPassword,
            role: 'player'
        });

        res.redirect('/players');
    } catch (error) {
        // Unique indexes on username/email surface here as duplicate-key errors.
        if (error.code === 11000) {
            return res.render('add-player', buildAddPlayerViewModel({
                error: 'Username or email already exists.',
                formData: {
                    username: req.body.username || '',
                    email: req.body.email || ''
                }
            }));
        }
        res.render('add-player', buildAddPlayerViewModel({
            error: 'Failed to create player: ' + error.message,
            formData: {
                username: req.body.username || '',
                email: req.body.email || ''
            }
        }));
    }
}

// Editing starts by loading the current record so the form can be pre-filled.
async function showEditPlayerForm(req, res) {
    try {
        const player = await Player.findOne({ _id: req.params.id });
        if (!player) {
            return res.render('edit-player', buildEditPlayerViewModel({
                error: 'Player not found.'
            }));
        }
        res.render('edit-player', buildEditPlayerViewModel({
            player,
            formData: {
                username: player.username,
                email: player.email
            }
        }));
    } catch (error) {
        res.render('edit-player', buildEditPlayerViewModel({
            error: 'Failed to load player: ' + error.message
        }));
    }
}

// Updating a player may also require refreshing the current session username.
async function updatePlayer(req, res) {
    try {
        const username = (req.body.username || '').trim();
        const email = (req.body.email || '').trim();
        const player = await Player.findOne({ _id: req.params.id });
        const formData = {
            username,
            email
        };

        if (!player) {
            return res.render('edit-player', buildEditPlayerViewModel({
                error: 'Player not found.'
            }));
        }

        if (!username || !email) {
            return res.render('edit-player', buildEditPlayerViewModel({
                player,
                error: 'Username and email are required.',
                formData
            }));
        }

        if (username.length < 3 || username.length > 20) {
            return res.render('edit-player', buildEditPlayerViewModel({
                player,
                error: 'Username must be between 3 and 20 characters.',
                formData
            }));
        }

        if (!email.includes('@')) {
            return res.render('edit-player', buildEditPlayerViewModel({
                player,
                error: 'Please enter a valid email address.',
                formData
            }));
        }

        await Player.updateOne( 
            { _id: req.params.id },
            { username, email }
        );

        // If an admin edits their own username, the active session must match.
        if (String(player._id) === String(req.session.user.id)) {
            req.session.user = {
                ...req.session.user,
                username
            };
        }

        res.redirect('/players');
    } catch (error) {
        const player = {
            _id: req.params.id,
            username: (req.body.username || '').trim(),
            email: (req.body.email || '').trim()
        };

        if (error.code === 11000) {
            return res.render('edit-player', buildEditPlayerViewModel({
                player,
                error: 'Username or email already exists.',
                formData: {
                    username: player.username,
                    email: player.email
                }
            }));
        }
        res.render('edit-player', buildEditPlayerViewModel({
            player,
            error: 'Failed to update player: ' + error.message,
            formData: {
                username: player.username,
                email: player.email
            }
        }));
    }
}

// Deletion is blocked when it would orphan score history or remove the final admin.
async function deletePlayer(req, res) {
    try {
        const player = await Player.findOne({ _id: req.params.id });

        if (!player) {
            return renderPlayersPage(res, {
                error: 'Player not found.'
            });
        }

        const linkedScores = await Score.countDocuments({ playerId: player._id });
        if (linkedScores > 0) {
            return renderPlayersPage(res, {
                error: 'Cannot delete this player because score records are still linked to the account.'
            });
        }

        if (player.role === 'admin') {
            const adminCount = await Player.countDocuments({ role: 'admin' });
            if (adminCount <= 1) {
                return renderPlayersPage(res, {
                    error: 'Cannot delete the last remaining admin account.'
                });
            }
        }

        // Deleting the currently logged-in admin should also end that browser session.
        const isDeletingSelf = String(player._id) === String(req.session.user.id);

        await player.deleteOne();

        if (isDeletingSelf) {
            return req.session.destroy((err) => { 
                if (err) {
                    console.error('Error destroying session:', err);
                }
                res.redirect('/login'); 
            });
        }

        res.redirect('/players');
    } catch (error) {
        console.error('Error deleting player:', error);
        return renderPlayersPage(res, {
            error: 'Failed to delete player: ' + error.message
        });
    }
}

module.exports = {
    getAllPlayers,
    showAddPlayerForm,
    createPlayer,
    showEditPlayerForm,
    updatePlayer,
    deletePlayer,
};
