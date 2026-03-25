const mongoose = require('mongoose');

// create a new schema for Leaderboard Entry
const leaderboardEntrySchema = new mongoose.Schema({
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

// create a new Leaderboard Entry model based on leaderboardEntrySchema
const LeaderboardEntry = mongoose.model('LeaderboardEntry', leaderboardEntrySchema, 'leaderboard_entries');

module.exports = LeaderboardEntry;
