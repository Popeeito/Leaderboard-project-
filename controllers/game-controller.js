const Game = require('../models/game-model');
const Score = require('../models/score-model');

function buildGameViewModel(overrides = {}) {
    return {
        game: null,
        error: null,
        formData: {
            name: '',
            description: '',
            developer: '',
            releaseYear: ''
        },
        ...overrides
    };
}

async function renderGamesPage(res, overrides = {}) {
    try {
        const games = overrides.games || await Game.find();
        return res.render('games', {
            games,
            error: null,
            ...overrides
        });
    } catch (error) {
        return res.render('games', {
            games: [],
            error: overrides.error || 'Failed to retrieve games: ' + error.message
        });
    }
}

// GET - Show all games
async function getAllGames(req, res) {
    return renderGamesPage(res);
}

// GET - Show add game form
function showAddGameForm(req, res) {
    res.render('add-game', buildGameViewModel());
}

// POST - Create a new game
async function createGame(req, res) {
    try {
        const name = (req.body.name || '').trim();
        const description = (req.body.description || '').trim();
        const developer = (req.body.developer || '').trim();
        const releaseYear = (req.body.releaseYear || '').trim();
        const formData = {
            name,
            description,
            developer,
            releaseYear
        };

        if (!name || !description || !developer || !releaseYear) {
            return res.render('add-game', buildGameViewModel({
                error: 'All fields are required.',
                formData
            }));
        }

        if (Number.isNaN(Number(releaseYear)) || Number(releaseYear) <= 0) {
            return res.render('add-game', buildGameViewModel({
                error: 'Release year must be a valid positive number.',
                formData
            }));
        }

        await Game.create({
            name,
            description,
            developer,
            releaseYear
        });

        res.redirect('/games');
    } catch (error) {
        if (error.code === 11000) {
            return res.render('add-game', buildGameViewModel({
                error: 'Game name already exists.',
                formData: {
                    name: (req.body.name || '').trim(),
                    description: (req.body.description || '').trim(),
                    developer: (req.body.developer || '').trim(),
                    releaseYear: (req.body.releaseYear || '').trim()
                }
            }));
        }
        res.render('add-game', buildGameViewModel({
            error: 'Failed to create game: ' + error.message,
            formData: {
                name: (req.body.name || '').trim(),
                description: (req.body.description || '').trim(),
                developer: (req.body.developer || '').trim(),
                releaseYear: (req.body.releaseYear || '').trim()
            }
        }));
    }
}

// GET - Show edit game form
async function showEditGameForm(req, res) {
    try {
        const game = await Game.findOne({ _id: req.params.id });
        if (!game) {
            return res.render('edit-game', buildGameViewModel({
                error: 'Game not found.'
            }));
        }

        res.render('edit-game', buildGameViewModel({
            game,
            formData: {
                name: game.name,
                description: game.description,
                developer: game.developer,
                releaseYear: game.releaseYear
            }
        }));
    } catch (error) {
        res.render('edit-game', buildGameViewModel({
            error: 'Failed to load game: ' + error.message
        }));
    }
}

// POST - Update a game
async function updateGame(req, res) {
    try {
        const name = (req.body.name || '').trim();
        const description = (req.body.description || '').trim();
        const developer = (req.body.developer || '').trim();
        const releaseYear = (req.body.releaseYear || '').trim();
        const game = await Game.findOne({ _id: req.params.id });
        const formData = {
            name,
            description,
            developer,
            releaseYear
        };

        if (!game) {
            return res.render('edit-game', buildGameViewModel({
                error: 'Game not found.'
            }));
        }

        if (!name || !description || !developer || !releaseYear) {
            return res.render('edit-game', buildGameViewModel({
                game,
                error: 'All fields are required.',
                formData
            }));
        }

        if (Number.isNaN(Number(releaseYear)) || Number(releaseYear) <= 0) {
            return res.render('edit-game', buildGameViewModel({
                game,
                error: 'Release year must be a valid positive number.',
                formData
            }));
        }

        await Game.updateOne(
            { _id: req.params.id },
            {
                name,
                description,
                developer,
                releaseYear
            }
        );

        res.redirect('/games');
    } catch (error) {
        const game = {
            _id: req.params.id,
            name: (req.body.name || '').trim(),
            description: (req.body.description || '').trim(),
            developer: (req.body.developer || '').trim(),
            releaseYear: (req.body.releaseYear || '').trim()
        };

        if (error.code === 11000) {
            return res.render('edit-game', buildGameViewModel({
                game,
                error: 'Game name already exists.',
                formData: {
                    name: game.name,
                    description: game.description,
                    developer: game.developer,
                    releaseYear: game.releaseYear
                }
            }));
        }
        res.render('edit-game', buildGameViewModel({
            game,
            error: 'Failed to update game: ' + error.message,
            formData: {
                name: game.name,
                description: game.description,
                developer: game.developer,
                releaseYear: game.releaseYear
            }
        }));
    }
}

// POST - Delete a game
async function deleteGame(req, res) {
    try {
        // 1. Find the specific document first
        const game = await Game.findById(req.params.id);

        if (!game) {
            return renderGamesPage(res, {
                error: 'Game not found.'
            });
        }

        const linkedScores = await Score.countDocuments({ gameId: game._id });
        if (linkedScores > 0) {
            return renderGamesPage(res, {
                error: 'Cannot delete this game because score records are still linked to it.'
            });
        }
        
        // 2. If the game exists, call deleteOne() on the document itself.
        // THIS is what triggers your gameSchema.post('deleteOne') hook!
        await game.deleteOne();

        res.redirect('/games');
    } catch (error) {
        console.error("Error deleting game:", error);
        return renderGamesPage(res, {
            error: 'Failed to delete game: ' + error.message
        });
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
