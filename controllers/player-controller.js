const Player = require('../models/player-model');
const bcrypt = require('bcrypt');
const Score = require('../models/score-model');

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

// get - show all players from database
async function getAllPlayers(req, res) {
    return renderPlayersPage(res);
}

// get - show add player form
function showAddPlayerForm(req, res) {
    res.render('add-player', buildAddPlayerViewModel());
}

// post - save new player to database
async function createPlayer(req, res) {
    try {
        const username = (req.body.username || '').trim();
        const email = (req.body.email || '').trim();
        const password = req.body.password || '';
        const formData = {
            username,
            email
        };

        // check if all fields are provided
        if (!username || !email || !password) {
            return res.render('add-player', buildAddPlayerViewModel({
                error: 'All fields are required.',
                formData
            }));
        }

        //  check username length
        if (username.length < 3 || username.length > 20) {
            return res.render('add-player', buildAddPlayerViewModel({
                error: 'Username must be between 3 and 20 characters.',
                formData
            }));
        }

        // check password length
        if (password.length < 6) {
            return res.render('add-player', buildAddPlayerViewModel({
                error: 'Password must be at least 6 characters.',
                formData
            }));
        }

        // check email format
        if (!email.includes('@')) {
            return res.render('add-player', buildAddPlayerViewModel({
                error: 'Please enter a valid email address.',
                formData
            }));
        }
        // hash password before save
        const encryptedPassword = await bcrypt.hash(password,10);
        // create the player in the database

        await Player.create({
            username,
            email,
            password: encryptedPassword,
            role: 'player'
        });

        res.redirect('/players');
    } catch (error) {
        // handle duplicate key error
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

// get - load edit player form with player data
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

// post - update player details in database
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

        // ensures fields are not empty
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

// post - delete a player from database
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
