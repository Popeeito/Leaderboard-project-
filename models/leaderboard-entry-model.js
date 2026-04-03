const mongoose = require('mongoose');

const leaderboardEntrySchema = new mongoose.Schema({
    scoreId: {
        type: mongoose.Schema.Types.ObjectId
    },
    playerName: {
        type: String,
        required: [true, 'A leaderboard entry must have a player name']
    },
    gameName: {
        type: String,
        required: [true, 'A leaderboard entry must have a game name'],
        minlength: [1, 'Game name must be at least 1 character']
    },
    score: {
        type: Number,
        required: [true, 'A leaderboard entry score is required'],
        min: [0, 'Score cannot be negative']
    },
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'medium'
    },
    playedAt: {
        type: Date,
        default: Date.now
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const LeaderboardEntry = mongoose.model('LeaderboardEntry', leaderboardEntrySchema, 'leaderboard_entries');

module.exports = LeaderboardEntry;
