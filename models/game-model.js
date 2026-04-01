// Games act as reference data for score entry and game-specific discussion pages.
const mongoose = require('mongoose');
const GameComment = require('./game-comment-model');

const gameSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'A game must have a name'],
        unique: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    description: {
        type: String,
        required: [true, 'A game must have a description']
    },
    developer: {
        type: String,
        required: [true, 'A game must have a developer']
    },
    releaseYear: {
        type: Number,
        required: [true, 'A game must have a release year']
    }
});

// Removing a game should also remove comments that no longer have a valid parent.
gameSchema.post('deleteOne', { document: true, query: false }, async function() {
    try {
        await GameComment.deleteMany({ gameId: this._id });

        console.log(`Successfully cleaned up related data for deleted game: ${this.name}`);
    } catch (error) {
        console.error(`Error cleaning up game data for ${this.name}:`, error);
    }
});

const Game = mongoose.model('Game', gameSchema, 'games');

module.exports = Game;
