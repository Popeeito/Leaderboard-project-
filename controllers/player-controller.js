const Player = require('../models/player-model');

// GET - Show all players
async function getAllPlayers(req, res) {
    try {
        const players = await Player.find();
        res.render('players', { players: players, error: null });
    } catch (error) {
        res.render('players', { players: [], error: 'Failed to retrieve players: ' + error.message });
    }
}

// GET - Show add player form
function showAddPlayerForm(req, res) {
    res.render('add-player', { error: null });
}

// POST - Create a new player
async function createPlayer(req, res) {
    try {
        const { username, email, password } = req.body;

        // Validation: check all fields are provided
        if (!username || !email || !password) {
            return res.render('add-player', { error: 'All fields are required.' });
        }

        // Validation: check username length
        if (username.length < 3 || username.length > 20) {
            return res.render('add-player', { error: 'Username must be between 3 and 20 characters.' });
        }

        // Validation: check password length
        if (password.length < 6) {
            return res.render('add-player', { error: 'Password must be at least 6 characters.' });
        }

        // Validation: check email format
        if (!email.includes('@')) {
            return res.render('add-player', { error: 'Please enter a valid email address.' });
        }

        // Create the player in the database
        await Player.create({
            username: username,
            email: email,
            password: password,
            role: 'player'
        });

        res.redirect('/players');
    } catch (error) {
        // Handle duplicate key error
        if (error.code === 11000) {
            return res.render('add-player', { error: 'Username or email already exists.' });
        }
        res.render('add-player', { error: 'Failed to create player: ' + error.message });
    }
}

// GET - Show edit player form
async function showEditPlayerForm(req, res) {
    try {
        const player = await Player.findOne({ _id: req.params.id });
        if (!player) {
            return res.render('edit-player', { player: null, error: 'Player not found.' });
        }
        res.render('edit-player', { player: player, error: null });
    } catch (error) {
        res.render('edit-player', { player: null, error: 'Failed to load player: ' + error.message });
    }
}

// POST - Update a player
async function updatePlayer(req, res) {
    try {
        const { username, email } = req.body;

        // Validation
        if (!username || !email) {
            const player = await Player.findOne({ _id: req.params.id });
            return res.render('edit-player', { player: player, error: 'Username and email are required.' });
        }

        const player = await Player.findOne({ _id: req.params.id });
        player.username = username;
        player.email = email;

        await player.save();

        res.redirect('/players');
    } catch (error) {
        if (error.code === 11000) {
            const player = await Player.findOne({ _id: req.params.id });
            return res.render('edit-player', { player: player, error: 'Username or email already exists.' });
        }
        res.redirect('/players');
    }
}

// POST - Delete a player
async function deletePlayer(req, res) {
    try {
        const player = await Player.findOne({ _id: req.params.id });

        if (!player) {
            return res.redirect('/players');
        }

        await player.remove(); 

        res.redirect('/players');
    } catch (error) {
        console.error('Error deleting player:', error);
        res.redirect('/players');
    }
}

module.exports = {
    getAllPlayers,
    showAddPlayerForm,
    createPlayer,
    showEditPlayerForm,
    updatePlayer,
    deletePlayer
};
