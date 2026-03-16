const mongoose = require('mongoose');

// create a new schema for Score
const scoreSchema = new mongoose.Schema({
    playerName: {
        type: String,
        required: [true, 'A score must have a player name']
    },
    gameName: {
        type: String,
        required: [true, 'A score must have a game name'],
        minlength: [1, 'Game name must be at least 1 character']
    },
    score: {
        type: Number,
        required: [true, 'A score value is required'],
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
    }
});

// create a new Score model based on scoreSchema
const Score = mongoose.model('Score', scoreSchema, 'scores');

module.exports = Score;
