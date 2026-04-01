// Admin-only game management controller. Games act as shared reference data for
// scores and game-specific comments, so deletions require extra care.
const Game = require('../models/game-model');
const Score = require('../models/score-model');

// Shared form state keeps add/edit views consistent.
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

// Central list renderer keeps error handling for the games page in one place.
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

async function getAllGames(req, res) {
    return renderGamesPage(res);
}

function showAddGameForm(req, res) {
    res.render('add-game', buildGameViewModel());
}

// Create a game after validating the fields expected by the schema and UI.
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

// Load the current game so the edit form can display existing values.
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

// Update keeps validation aligned with creation to avoid inconsistent records.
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

// Games with linked scores cannot be deleted because score history depends on them.
async function deleteGame(req, res) {
    try {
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
        
        // Calling deleteOne on the document triggers the schema cleanup hook for comments.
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
