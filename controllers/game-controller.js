const Game = require('../models/game-model');

// GET - Show all games
async function getAllGames(req, res) {
    try {
        const games = await Game.find();
        res.render('games', { games: games, error: null });
    } catch (error) {
        res.render('games', { games: [], error: 'Failed to retrieve games: ' + error.message });
    }
}

// GET - Show add game form
function showAddGameForm(req, res) {
    res.render('add-game', { error: null });
}

// POST - Create a new game
async function createGame(req, res) {
    try {
        const { name, description, developer, releaseYear } = req.body;

        if (!name) {
            return res.render('add-game', { error: 'Game name is required.' });
        }

        await Game.create({
            name: name,
            description: description,
            developer: developer,
            releaseYear: releaseYear
        });

        res.redirect('/games');
    } catch (error) {
        if (error.code === 11000) {
            return res.render('add-game', { error: 'Game name already exists.' });
        }
        res.render('add-game', { error: 'Failed to create game: ' + error.message });
    }
}

// GET - Show edit game form
async function showEditGameForm(req, res) {
    try {
        const game = await Game.findOne({ _id: req.params.id });
        if (!game) {
            return res.render('edit-game', { game: null, error: 'Game not found.' });
        }
        res.render('edit-game', { game: game, error: null });
    } catch (error) {
        res.render('edit-game', { game: null, error: 'Failed to load game: ' + error.message });
    }
}

// POST - Update a game
async function updateGame(req, res) {
    try {
        const { name, description, developer, releaseYear } = req.body;

        if (!name) {
            const game = await Game.findOne({ _id: req.params.id });
            return res.render('edit-game', { game: game, error: 'Game name is required.' });
        }

        await Game.updateOne(
            { _id: req.params.id },
            {
                name: name,
                description: description,
                developer: developer,
                releaseYear: releaseYear
            }
        );

        res.redirect('/games');
    } catch (error) {
        if (error.code === 11000) {
            const game = await Game.findOne({ _id: req.params.id });
            return res.render('edit-game', { game: game, error: 'Game name already exists.' });
        }
        res.redirect('/games');
    }
}

// POST - Delete a game
async function deleteGame(req, res) {
    try {
        // 1. Find the specific document first
        const game = await Game.findById(req.params.id);
        
        // 2. If the game exists, call deleteOne() on the document itself.
        // THIS is what triggers your gameSchema.post('deleteOne') hook!
        if (game) {
            await game.deleteOne();
        }

        res.redirect('/games');
    } catch (error) {
        console.error("Error deleting game:", error);
        res.redirect('/games');
    }
}

module.exports = {
    getAllGames,
    showAddGameForm,
    createGame,
    showEditGameForm,
    updateGame,
    deleteGame
};
