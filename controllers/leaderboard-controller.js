const Score = require('../models/score-model');
const { getCurrentUser } = require('./auth-controller');

// GET - Show leaderboard (top 10 scores sorted by highest)
async function showLeaderboard(req, res) {
    try {
        // Retrieve scores from the database, sorted by score descending, limit to 10
        const scores = await Score.find().sort({ score: -1 }).limit(10);
        const user = getCurrentUser();
        res.render('leaderboard', { scores: scores, user: user, error: null });
    } catch (error) {
        const user = getCurrentUser();
        res.render('leaderboard', { scores: [], user: user, error: 'Failed to load leaderboard: ' + error.message });
    }
}

module.exports = {
    showLeaderboard
};
