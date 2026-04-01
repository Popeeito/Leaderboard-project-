// Score records are the source of truth for both the score history page and the
// computed leaderboard.
const mongoose = require('mongoose');

const scoreSchema = new mongoose.Schema({
    playerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Player',
        required: [true, 'A score must belong to a player']
    },
    gameId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Game',
        required: [true, 'A score must belong to a game']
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
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Score = mongoose.model('Score', scoreSchema, 'scores');

module.exports = Score;
