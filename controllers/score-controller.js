// Score controller for score history CRUD. It also applies the rule that
// admins may manage any score while players manage only their own.
const Score = require('../models/score-model');
const Player = require('../models/player-model');
const Game = require('../models/game-model');

// HTML date inputs expect a YYYY-MM-DD string rather than a full Date object.
function todayDateValue() {
    return new Date().toISOString().split('T')[0];
}

// Build form state from the request so validation errors can re-render cleanly.
function buildScoreFormData(req, overrides = {}) {
    const user = req.session.user;
    // Players are locked to their own account, while admins may choose any player.
    const selectedPlayerId = user.role === 'admin' ? (req.body.playerId || '') : user.id;

    return {
        playerId: selectedPlayerId,
        gameId: req.body.gameId || '',
        score: req.body.score || '',
        difficulty: req.body.difficulty || 'medium',
        playedAt: req.body.playedAt || todayDateValue(),
        ...overrides
    };
}

// Convert a stored score back into the string values expected by the edit form.
function buildScoreFormDataFromEntry(scoreEntry) {
    const playerId = scoreEntry.playerId && scoreEntry.playerId._id
        ? scoreEntry.playerId._id.toString()
        : scoreEntry.playerId.toString();
    const gameId = scoreEntry.gameId && scoreEntry.gameId._id
        ? scoreEntry.gameId._id.toString()
        : scoreEntry.gameId.toString();

    return {
        playerId,
        gameId,
        score: scoreEntry.score,
        difficulty: scoreEntry.difficulty,
        playedAt: new Date(scoreEntry.playedAt).toISOString().split('T')[0]
    };
}

// Ownership is checked in one place so edit/delete flows stay consistent.
function canManageScore(scoreEntry, user) {
    if (user.role === 'admin') {
        return true;
    }

    const ownerId = scoreEntry.playerId && scoreEntry.playerId._id
        ? scoreEntry.playerId._id.toString()
        : scoreEntry.playerId.toString();

    return ownerId === user.id;
}

// The scores page displays friendly names instead of raw ObjectId references.
async function renderScoresPage(res, user, overrides = {}) {
    try {
        const { scores: providedScores, ...viewOverrides } = overrides;
        const scoreEntries = providedScores
            ? providedScores
            : await Score.find()
                .populate('playerId', 'username')
                .populate('gameId', 'name')
                .sort({ playedAt: -1, createdAt: -1 });

        // Fallback labels keep older records readable if related documents were removed.
        const scores = scoreEntries.map((entry) => ({
            _id: entry._id,
            playerName: entry.playerId?.username || 'Deleted Player',
            gameName: entry.gameId?.name || 'Deleted Game',
            score: entry.score,
            difficulty: entry.difficulty,
            playedAt: entry.playedAt,
            ownerId: entry.playerId?._id?.toString() || null
        }));

        return res.render('scores', { scores, user, error: null, ...viewOverrides });
    } catch (error) {
        return res.render('scores', {
            scores: [],
            user,
            error: overrides.error || 'Failed to retrieve scores: ' + error.message
        });
    }
}

// Both add and edit pages need the same supporting data: players, games, and defaults.
async function renderScoreForm(res, viewName, user, overrides = {}) {
    const [players, games] = await Promise.all([
        Player.find().sort({ username: 1 }),
        Game.find().sort({ name: 1 })
    ]);

    res.render(viewName, {
        players,
        games,
        user,
        error: null,
        formData: {
            playerId: user.role === 'admin' ? '' : user.id,
            gameId: '',
            score: '',
            difficulty: 'medium',
            playedAt: todayDateValue()
        },
        scoreEntry: null,
        ...overrides
    });
}

async function getAllScores(req, res) {
    return renderScoresPage(res, req.session.user);
}

// The add form can fail before submission if related data cannot be loaded.
async function showAddScoreForm(req, res) {
    try {
        await renderScoreForm(res, 'add-score', req.session.user);
    } catch (error) {
        res.render('add-score', {
            players: [],
            games: [],
            user: req.session.user,
            error: 'Failed to load players and games: ' + error.message,
            formData: buildScoreFormData(req),
            scoreEntry: null
        });
    }
}

// Create a score after validating ownership rules, numeric values, and references.
async function createScore(req, res) {
    const formData = buildScoreFormData(req);

    try {
        const { gameId, score, difficulty, playedAt } = formData;
        // Non-admin users cannot submit scores on behalf of another player.
        const playerId = req.session.user.role === 'admin' ? formData.playerId : req.session.user.id;

        if (!playerId || !gameId || score === '' || !playedAt) {
            return renderScoreForm(res, 'add-score', req.session.user, {
                error: 'Player, game, score, and played date are required.',
                formData: { ...formData, playerId }
            });
        }

        const scoreNum = Number(score);
        if (Number.isNaN(scoreNum) || scoreNum < 0) {
            return renderScoreForm(res, 'add-score', req.session.user, {
                error: 'Score must be a non-negative number.',
                formData: { ...formData, playerId }
            });
        }

        const validDifficulties = ['easy', 'medium', 'hard'];
        if (!validDifficulties.includes(difficulty)) {
            return renderScoreForm(res, 'add-score', req.session.user, {
                error: 'Difficulty must be easy, medium, or hard.',
                formData: { ...formData, playerId }
            });
        }

        const [player, game] = await Promise.all([
            Player.findById(playerId),
            Game.findById(gameId)
        ]);

        // Verify the referenced player and game before creating the score document.
        if (!player || !game) {
            return renderScoreForm(res, 'add-score', req.session.user, {
                error: 'Please select a valid player and game.',
                formData: { ...formData, playerId }
            });
        }

        await Score.create({
            playerId: player._id,
            gameId: game._id,
            score: scoreNum,
            difficulty,
            playedAt
        });

        res.redirect('/scores');
    } catch (error) {
        await renderScoreForm(res, 'add-score', req.session.user, {
            error: 'Failed to add score: ' + error.message,
            formData
        });
    }
}

// Editing first loads the record with populated names so the form can show context.
async function showEditScoreForm(req, res) {
    try {
        const scoreEntry = await Score.findById(req.params.id)
            .populate('playerId', 'username')
            .populate('gameId', 'name');

        if (!scoreEntry) {
            return renderScoreForm(res, 'edit-score', req.session.user, {
                error: 'Score not found.'
            });
        }

        if (!canManageScore(scoreEntry, req.session.user)) {
            return renderScoresPage(res, req.session.user, {
                error: 'You can only edit your own scores unless you are an admin.'
            });
        }

        await renderScoreForm(res, 'edit-score', req.session.user, {
            scoreEntry,
            formData: buildScoreFormDataFromEntry(scoreEntry)
        });
    } catch (error) {
        await renderScoreForm(res, 'edit-score', req.session.user, {
            error: 'Failed to load score: ' + error.message
        });
    }
}

// Update follows the same validation rules as creation, with an added ownership check.
async function updateScore(req, res) {
    const formData = buildScoreFormData(req);

    try {
        const existingScore = await Score.findById(req.params.id)
            .populate('playerId', 'username')
            .populate('gameId', 'name');

        if (!existingScore) {
            return renderScoresPage(res, req.session.user, {
                error: 'Score not found.'
            });
        }

        if (!canManageScore(existingScore, req.session.user)) {
            return renderScoresPage(res, req.session.user, {
                error: 'You can only edit your own scores unless you are an admin.'
            });
        }

        // Players keep their original owner id; only admins may reassign the score owner.
        const playerId = req.session.user.role === 'admin'
            ? formData.playerId
            : existingScore.playerId._id.toString();

        if (!playerId || !formData.gameId || formData.score === '' || !formData.playedAt) {
            return renderScoreForm(res, 'edit-score', req.session.user, {
                error: 'All fields are required.',
                scoreEntry: { _id: req.params.id },
                formData: { ...formData, playerId }
            });
        }

        const scoreNum = Number(formData.score);
        if (Number.isNaN(scoreNum) || scoreNum < 0) {
            return renderScoreForm(res, 'edit-score', req.session.user, {
                error: 'Score must be a non-negative number.',
                scoreEntry: { _id: req.params.id },
                formData: { ...formData, playerId }
            });
        }

        const validDifficulties = ['easy', 'medium', 'hard'];
        if (!validDifficulties.includes(formData.difficulty)) {
            return renderScoreForm(res, 'edit-score', req.session.user, {
                error: 'Difficulty must be easy, medium, or hard.',
                scoreEntry: { _id: req.params.id },
                formData: { ...formData, playerId }
            });
        }

        const [player, game] = await Promise.all([
            Player.findById(playerId),
            Game.findById(formData.gameId)
        ]);

        if (!player || !game) {
            return renderScoreForm(res, 'edit-score', req.session.user, {
                error: 'Please select a valid player and game.',
                scoreEntry: { _id: req.params.id },
                formData: { ...formData, playerId }
            });
        }

        await Score.updateOne(
            { _id: req.params.id },
            {
                playerId: player._id,
                gameId: game._id,
                score: scoreNum,
                difficulty: formData.difficulty,
                playedAt: formData.playedAt
            }
        );

        res.redirect('/scores');
    } catch (error) {
        await renderScoreForm(res, 'edit-score', req.session.user, {
            error: 'Failed to update score: ' + error.message,
            scoreEntry: { _id: req.params.id },
            formData
        });
    }
}

// Deletion is allowed only for the score owner or an admin.
async function deleteScore(req, res) {
    try {
        const scoreEntry = await Score.findById(req.params.id);

        if (!scoreEntry) {
            return renderScoresPage(res, req.session.user, {
                error: 'Score not found.'
            });
        }

        if (!canManageScore(scoreEntry, req.session.user)) {
            return renderScoresPage(res, req.session.user, {
                error: 'You can only delete your own scores unless you are an admin.'
            });
        }

        await scoreEntry.deleteOne();
        res.redirect('/scores');
    } catch (error) {
        return renderScoresPage(res, req.session.user, {
            error: 'Failed to delete score: ' + error.message
        });
    }
}

module.exports = {
    getAllScores,
    showAddScoreForm,
    createScore,
    showEditScoreForm,
    updateScore,
    deleteScore
};
