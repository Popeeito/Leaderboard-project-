const Score = require('../models/score-model');
const Player = require('../models/player-model');

// GET - Show all scores
async function getAllScores(req, res) {
    try {
        const scores = await Score.find();
        res.render('scores', { scores: scores, error: null });
    } catch (error) {
        res.render('scores', { scores: [], error: 'Failed to retrieve scores: ' + error.message });
    }
}

// GET - Show add score form
async function showAddScoreForm(req, res) {
    try {
        const players = await Player.find();
        res.render('add-score', { players: players, error: null });
    } catch (error) {
        res.render('add-score', { players: [], error: 'Failed to load players: ' + error.message });
    }
}

// POST - Create a new score
async function createScore(req, res) {
    try {
        const { playerName, gameName, score, difficulty } = req.body;

        // Validation: check all required fields
        if (!playerName || !gameName || score === undefined || score === '') {
            const players = await Player.find();
            return res.render('add-score', { players: players, error: 'Player name, game name, and score are required.' });
        }

        // Validation: check score is a number and not negative
        const scoreNum = Number(score);
        if (isNaN(scoreNum) || scoreNum < 0) {
            const players = await Player.find();
            return res.render('add-score', { players: players, error: 'Score must be a non-negative number.' });
        }

        // Validation: check difficulty is valid
        const validDifficulties = ['easy', 'medium', 'hard'];
        if (difficulty && !validDifficulties.includes(difficulty)) {
            const players = await Player.find();
            return res.render('add-score', { players: players, error: 'Difficulty must be easy, medium, or hard.' });
        }

        // Create the score in the database
        await Score.create({
            playerName: playerName,
            gameName: gameName,
            score: scoreNum,
            difficulty: difficulty || 'medium'
        });

        res.redirect('/scores');
    } catch (error) {
        const players = await Player.find();
        res.render('add-score', { players: players, error: 'Failed to add score: ' + error.message });
    }
}

// GET - Show edit score form
async function showEditScoreForm(req, res) {
    try {
        const scoreEntry = await Score.findOne({ _id: req.params.id });
        const players = await Player.find();
        if (!scoreEntry) {
            return res.render('edit-score', { scoreEntry: null, players: players, error: 'Score not found.' });
        }
        res.render('edit-score', { scoreEntry: scoreEntry, players: players, error: null });
    } catch (error) {
        res.render('edit-score', { scoreEntry: null, players: [], error: 'Failed to load score: ' + error.message });
    }
}

// POST - Update a score
async function updateScore(req, res) {
    try {
        const { playerName, gameName, score, difficulty } = req.body;

        // Validation
        if (!playerName || !gameName || score === undefined || score === '') {
            const scoreEntry = await Score.findOne({ _id: req.params.id });
            const players = await Player.find();
            return res.render('edit-score', { scoreEntry: scoreEntry, players: players, error: 'All fields are required.' });
        }

        const scoreNum = Number(score);
        if (isNaN(scoreNum) || scoreNum < 0) {
            const scoreEntry = await Score.findOne({ _id: req.params.id });
            const players = await Player.find();
            return res.render('edit-score', { scoreEntry: scoreEntry, players: players, error: 'Score must be a non-negative number.' });
        }

        await Score.updateOne(
            { _id: req.params.id },
            { playerName: playerName, gameName: gameName, score: scoreNum, difficulty: difficulty }
        );

        res.redirect('/scores');
    } catch (error) {
        res.redirect('/scores');
    }
}

// POST - Delete a score
async function deleteScore(req, res) {
    try {
        await Score.deleteOne({ _id: req.params.id });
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
