// Leaderboard controller. Rankings are computed directly from score documents
// and can be filtered by recent time ranges.
const Score = require('../models/score-model');
const { getCurrentUser } = require('./auth-controller');

// The same route supports multiple time windows through the `recent` query string.
async function showLeaderboard(req, res) {
    try {
        const recent = req.query.recent?.trim() || 'allTime';
        const query = {};

        // Build the MongoDB date filter before requesting the top 10 scores.
        if (recent === 'thisMonth') {
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
            query.playedAt = { $gte: startOfMonth, $lt: startOfNextMonth };
        } else if (recent === 'today') {
            const now = new Date();
            const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const startOfTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
            query.playedAt = { $gte: startOfToday, $lt: startOfTomorrow };
        }

        const scoreEntries = await Score.find(query)
            .populate('playerId', 'username')
            .populate('gameId', 'name')
            .sort({ score: -1, playedAt: 1 })
            .limit(10);

        // Populate friendly labels so the template does not need to understand ObjectIds.
        const scores = scoreEntries.map((entry) => ({
            _id: entry._id,
            playerName: entry.playerId?.username || 'Deleted Player',
            gameName: entry.gameId?.name || 'Deleted Game',
            gameId: entry.gameId?._id || null,
            score: entry.score,
            difficulty: entry.difficulty,
            playedAt: entry.playedAt
        }));

        res.render('leaderboard', {
            scores,
            user: getCurrentUser(req),
            error: null,
            recent
        });
    } catch (error) {
        res.render('leaderboard', {
            scores: [],
            user: getCurrentUser(req),
            recent: req.query.recent || 'allTime',
            error: 'Failed to load leaderboard: ' + error.message
        });
    }
}

module.exports = {
    showLeaderboard
};
