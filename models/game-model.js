const mongoose = require('mongoose');

// create a new schema for Game
const gameSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'A game must have a name'],
        unique: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// create a new Game model based on gameSchema
const Game = mongoose.model('Game', gameSchema, 'games');

module.exports = Game;
