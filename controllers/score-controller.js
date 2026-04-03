const Score = require('../models/score-model');
const Player = require('../models/player-model');
const Game = require('../models/game-model');

function getAddScoreViewModel(user, players, games, error, currentUsername = null) {
    const isAdmin = user?.role === 'admin';
    const resolvedCurrentUsername = currentUsername !== null
        ? currentUsername
        : (isAdmin ? '' : (user?.username || ''));

    return {
        players,
        games,
        user,
        isAdmin,
        currentUsername: resolvedCurrentUsername,
        error
    };
}

async function getCurrentScoreUsername(user) {
    if (!user || user.role === 'admin') {
        return '';
    }

    if (user.username) {
        return user.username;
    }

    if (!user.id) {
        return '';
    }

    const player = await Player.findOne({ _id: user.id });
    return player?.username || '';
}

// GET - Show all scores
async function getAllScores(req, res) {
    try {
        const scores = await Score.find();
        res.render('scores', { scores: scores, user: req.session.user, error: null });
    } catch (error) {
        res.render('scores', { scores: [], user: req.session.user, error: 'Failed to retrieve scores: ' + error.message });
    }
}

// GET - Show add score form
async function showAddScoreForm(req, res) {
    const user = req.session?.user || null;

    if (!user) {
        return res.redirect('/login');
    }

    try {
        const players = await Player.find();
        const games = await Game.find();
        const currentUsername = await getCurrentScoreUsername(user);
        res.render('add-score', getAddScoreViewModel(user, players, games, null, currentUsername));
    } catch (error) {
        const currentUsername = await getCurrentScoreUsername(user);
        res.render('add-score', getAddScoreViewModel(user, [], [], 'Failed to load players and games: ' + error.message, currentUsername));
    }
}

// POST - Create a new score
async function createScore(req, res) {
    const user = req.session?.user || null;

    if (!user) {
        return res.redirect('/login');
    }

    try {
        const { playerName, gameName, score, difficulty, playedAt } = req.body;
        const currentUsername = await getCurrentScoreUsername(user);
        const effectivePlayerName = user.role === 'admin'
            ? playerName
            : currentUsername;

        // Validation: check all required fields
        if (!effectivePlayerName || !gameName || score === undefined || score === '' || !playedAt) {
            const players = await Player.find();
            const games = await Game.find();
            return res.render('add-score', getAddScoreViewModel(user, players, games, 'Player name, game name, score, and played date are required.', currentUsername));
        }

        // Validation: check score is a number and not negative
        const scoreNum = Number(score);
        if (isNaN(scoreNum) || scoreNum < 0) {
            const players = await Player.find();
            const games = await Game.find();
            return res.render('add-score', getAddScoreViewModel(user, players, games, 'Score must be a non-negative number.', currentUsername));
        }

        // Validation: check difficulty is valid
        const validDifficulties = ['easy', 'medium', 'hard'];
        if (difficulty && !validDifficulties.includes(difficulty)) {
            const players = await Player.find();
            const games = await Game.find();
            return res.render('add-score', getAddScoreViewModel(user, players, games, 'Difficulty must be easy, medium, or hard.', currentUsername));
        }

        // Create the score in the database
        await Score.create({
            playerName: effectivePlayerName,
            gameName: gameName,
            score: scoreNum,
            difficulty: difficulty || 'medium',
            playedAt: playedAt
        });

        res.redirect('/scores');
    } catch (error) {
        const players = await Player.find();
        const games = await Game.find();
        const currentUsername = await getCurrentScoreUsername(user);
        res.render('add-score', getAddScoreViewModel(user, players, games, 'Failed to add score: ' + error.message, currentUsername));
    }
}

// GET - Show edit score form
async function showEditScoreForm(req, res) {
    const user = req.session?.user || null;

    if (!user) {
        return res.redirect('/login');
    }

    try {
        const scoreEntry = await Score.findOne({ _id: req.params.id });
        const players = await Player.find();
        const games = await Game.find();
        if (!scoreEntry) {
            return res.render('edit-score', { scoreEntry: null, players: players, games: games, user, error: 'Score not found.' });
        }
        // check if player owns this score
        if (scoreEntry.playerName !== user.username && user.role !== 'admin') {
            return res.redirect('/scores');
        }
        res.render('edit-score', { scoreEntry: scoreEntry, players: players, games: games, user, error: null });
    } catch (error) {
        res.render('edit-score', { scoreEntry: null, players: [], games: [], user, error: 'Failed to load score: ' + error.message });
    }
}

// POST - Update a score
async function updateScore(req, res) {
    const user = req.session?.user || null;

    if (!user) {
        return res.redirect('/login');
    }

    try {
        // find the score first
        const scoreEntry = await Score.findOne({ _id: req.params.id });

        if (!scoreEntry) {
            return res.redirect('/scores');
        }

        // then check ownership
        if (scoreEntry.playerName !== user.username && user.role !== 'admin') {
            return res.redirect('/scores');
        }

        const { playerName, gameName, score, difficulty, playedAt } = req.body;
        const effectivePlayerName = user.role === 'admin'
            ? playerName
            : scoreEntry.playerName;

        // Validation
        if (!effectivePlayerName || !gameName || score === undefined || score === '' || !playedAt) {
        
            const players = await Player.find();
            const games = await Game.find();
            return res.render('edit-score', { scoreEntry: scoreEntry, players: players, games: games, user, error: 'All fields are required.' });
        }

        const scoreNum = Number(score);
        if (isNaN(scoreNum) || scoreNum < 0) {
            
            const players = await Player.find();
            const games = await Game.find();
            return res.render('edit-score', { scoreEntry: scoreEntry, players: players, games: games, user, error: 'Score must be a non-negative number.' });
        }

        await Score.updateOne(
            { _id: req.params.id },
            { playerName: effectivePlayerName, gameName: gameName, score: scoreNum, difficulty: difficulty, playedAt: playedAt }
        );

        res.redirect('/scores');
    } catch (error) {
        res.redirect('/scores');
    }
}

// POST - Delete a score
async function deleteScore(req, res) {
    try {
        // find the score first
        const scoreEntry = await Score.findOne({ _id: req.params.id });

        if (!scoreEntry) {
            return res.redirect('/scores');
        }

        // then check ownership
        if (scoreEntry.playerName !== req.session.user.username && req.session.user.role !== 'admin') {
            return res.redirect('/scores');
        }

        await scoreEntry.deleteOne();
        res.redirect('/scores');
    } catch (error) {
        res.redirect('/scores');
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
