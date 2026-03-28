const LeaderboardEntry = require('../models/leaderboard-entry-model');
const Player = require('../models/player-model');
const Game = require('../models/game-model');
const { getCurrentUser } = require('./auth-controller');

// GET - Show leaderboard (top 10 entries sorted by highest)
async function showLeaderboard(req, res) {
    try {
        const recent = req.query.recent?.trim() || "allTime";
        let scores = [];

        if (recent === "allTime") {
            scores = await LeaderboardEntry.find()
                .sort({ score: -1 })
                .limit(10);
        } 
        else if (recent === "thisMonth") {
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

            scores = await LeaderboardEntry.find({
                playedAt: {
                    $gte: startOfMonth,
                    $lt: startOfNextMonth
                }
            })
            .sort({ score: -1 })
            .limit(10);
        } 
        else if (recent === "today") {
            const now = new Date();
            const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const startOfTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

            scores = await LeaderboardEntry.find({
                playedAt: {
                    $gte: startOfToday,
                    $lt: startOfTomorrow
                }
            })
            .sort({ score: -1 })
            .limit(10);
        } 
        else {
            scores = await LeaderboardEntry.find()
                .sort({ score: -1 })
                .limit(10);
        }

        return res.render("leaderboard", {
            scores,
            user: req.session.user || null,
            recent,
            error: null
        });
    } catch (error) {
        const user = getCurrentUser(req);
        return res.render("leaderboard", {
            scores: [],
            user,
            recent: req.query.recent || "allTime",
            error: "Failed to load leaderboard: " + error.message
        });
    }
}

// GET - Show all leaderboard entries
// async function getAllLeaderboardEntries(req, res) {
//     try {
//         const entries = await LeaderboardEntry.find().sort({ score: -1 });
//         res.render('leaderboard-manage', { entries: entries, user: req.session.user, error: null });
//     } catch (error) {
//         res.render('leaderboard-manage', { entries: [], user: req.session.user, error: 'Failed to retrieve leaderboard entries: ' + error.message });
//     }
// }

// // GET - Show add leaderboard form
// async function showAddLeaderboardForm(req, res) {
//     try {
//         const players = await Player.find();
//         const games = await Game.find();
//         res.render('add-leaderboard', { players: players, games: games, error: null });
//     } catch (error) {
//         res.render('add-leaderboard', { players: [], games: [], error: 'Failed to load players and games: ' + error.message });
//     }
// }

// // POST - Create a new leaderboard entry
// async function createLeaderboardEntry(req, res) {
//     try {
//         const { playerName, gameName, score, difficulty, playedAt } = req.body;

//         if (!playerName || !gameName || score === undefined || score === '' || !playedAt) {
//             const players = await Player.find();
//             const games = await Game.find();
//             return res.render('add-leaderboard', { players: players, games: games, error: 'Player name, game name, score, and played date are required.' });
//         }

//         const scoreNum = Number(score);
//         if (isNaN(scoreNum) || scoreNum < 0) {
//             const players = await Player.find();
//             const games = await Game.find();
//             return res.render('add-leaderboard', { players: players, games: games, error: 'Score must be a non-negative number.' });
//         }

//         const validDifficulties = ['easy', 'medium', 'hard'];
//         if (difficulty && !validDifficulties.includes(difficulty)) {
//             const players = await Player.find();
//             const games = await Game.find();
//             return res.render('add-leaderboard', { players: players, games: games, error: 'Difficulty must be easy, medium, or hard.' });
//         }

//         await LeaderboardEntry.create({
//             playerName: playerName,
//             gameName: gameName,
//             score: scoreNum,
//             difficulty: difficulty || 'medium',
//             playedAt: playedAt
//         });

//         res.redirect('/leaderboard/manage');
//     } catch (error) {
//         const players = await Player.find();
//         const games = await Game.find();
//         res.render('add-leaderboard', { players: players, games: games, error: 'Failed to add leaderboard entry: ' + error.message });
//     }
// }

// // GET - Show edit leaderboard form
// async function showEditLeaderboardForm(req, res) {
//     try {
//         const entry = await LeaderboardEntry.findOne({ _id: req.params.id });
//         const players = await Player.find();
//         const games = await Game.find();

//         if (!entry) {
//             return res.render('edit-leaderboard', { entry: null, players: players, games: games, error: 'Leaderboard entry not found.' });
//         }

//         res.render('edit-leaderboard', { entry: entry, players: players, games: games, error: null });
//     } catch (error) {
//         res.render('edit-leaderboard', { entry: null, players: [], games: [], error: 'Failed to load leaderboard entry: ' + error.message });
//     }
// }

// // POST - Update a leaderboard entry
// async function updateLeaderboardEntry(req, res) {
//     try {
//         const { playerName, gameName, score, difficulty, playedAt } = req.body;

//         if (!playerName || !gameName || score === undefined || score === '' || !playedAt) {
//             const entry = await LeaderboardEntry.findOne({ _id: req.params.id });
//             const players = await Player.find();
//             const games = await Game.find();
//             return res.render('edit-leaderboard', { entry: entry, players: players, games: games, error: 'All fields are required.' });
//         }

//         const scoreNum = Number(score);
//         if (isNaN(scoreNum) || scoreNum < 0) {
//             const entry = await LeaderboardEntry.findOne({ _id: req.params.id });
//             const players = await Player.find();
//             const games = await Game.find();
//             return res.render('edit-leaderboard', { entry: entry, players: players, games: games, error: 'Score must be a non-negative number.' });
//         }

//         await LeaderboardEntry.updateOne(
//             { _id: req.params.id },
//             { playerName: playerName, gameName: gameName, score: scoreNum, difficulty: difficulty, playedAt: playedAt }
//         );

//         res.redirect('/leaderboard/manage');
//     } catch (error) {
//         res.redirect('/leaderboard/manage');
//     }
// }

// // POST - Delete a leaderboard entry
// async function deleteLeaderboardEntry(req, res) {
//     try {
//         await LeaderboardEntry.deleteOne({ _id: req.params.id });
//         res.redirect('/leaderboard/manage');
//     } catch (error) {
//         res.redirect('/leaderboard/manage');
//     }
// }

module.exports = {
    showLeaderboard
};
