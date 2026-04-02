const Score = require('../models/score-model');
const Player = require('../models/player-model');
const Game = require('../models/game-model');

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
    try {
        const players = await Player.find();
        const games = await Game.find();
        res.render('add-score', { players: players, games: games, user: req.session.user, error: null });
    } catch (error) {
        res.render('add-score', { players: [], games: [], user:req.session.user , error: 'Failed to load players and games: ' + error.message });
    }
}

// POST - Create a new score
async function createScore(req, res) {
    try {
        const { playerName, gameName, score, difficulty, playedAt } = req.body;
        const effectivePlayerName = req.session.user.role === 'admin'
            ? playerName
            : req.session.user.username;

        // Validation: check all required fields
        if (!effectivePlayerName || !gameName || score === undefined || score === '' || !playedAt) {
            const players = await Player.find();
            const games = await Game.find();
            return res.render('add-score', { players: players, games: games, user: req.session.user, error: 'Player name, game name, score, and played date are required.' });
        }

        // Validation: check score is a number and not negative
        const scoreNum = Number(score);
        if (isNaN(scoreNum) || scoreNum < 0) {
            const players = await Player.find();
            const games = await Game.find();
            return res.render('add-score', { players: players, games: games, user: req.session.user, error: 'Score must be a non-negative number.' });
        }

        // Validation: check difficulty is valid
        const validDifficulties = ['easy', 'medium', 'hard'];
        if (difficulty && !validDifficulties.includes(difficulty)) {
            const players = await Player.find();
            const games = await Game.find();
            return res.render('add-score', { players: players, games: games, user: req.session.user, error: 'Difficulty must be easy, medium, or hard.' });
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
        res.render('add-score', { players: players, games: games, user: req.session.user, error: 'Failed to add score: ' + error.message });
    }
}

// GET - Show edit score form
async function showEditScoreForm(req, res) {
    try {
        const scoreEntry = await Score.findOne({ _id: req.params.id });
        const players = await Player.find();
        const games = await Game.find();
        if (!scoreEntry) {
            return res.render('edit-score', { scoreEntry: null, players: players, games: games,user: req.session.user, error: 'Score not found.' });
        }
        // check if player owns this score
        if (scoreEntry.playerName !== req.session.user.username && req.session.user.role !== 'admin') {
            return res.redirect('/scores');
        }
        res.render('edit-score', { scoreEntry: scoreEntry, players: players, games: games,user: req.session.user,  error: null });
    } catch (error) {
        res.render('edit-score', { scoreEntry: null, players: [], games: [],user: req.session.user,  error: 'Failed to load score: ' + error.message });
    }
}

// POST - Update a score
async function updateScore(req, res) {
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

        const { playerName, gameName, score, difficulty, playedAt } = req.body;
        const effectivePlayerName = req.session.user.role === 'admin'
            ? playerName
            : scoreEntry.playerName;

        // Validation
        if (!effectivePlayerName || !gameName || score === undefined || score === '' || !playedAt) {
        
            const players = await Player.find();
            const games = await Game.find();
            return res.render('edit-score', { scoreEntry: scoreEntry, players: players, games: games,user: req.session.user,  error: 'All fields are required.' });
        }

        const scoreNum = Number(score);
        if (isNaN(scoreNum) || scoreNum < 0) {
            
            const players = await Player.find();
            const games = await Game.find();
            return res.render('edit-score', { scoreEntry: scoreEntry, players: players, games: games,user: req.session.user,  error: 'Score must be a non-negative number.' });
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
