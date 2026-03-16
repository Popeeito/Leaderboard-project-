const mongoose = require('mongoose');

// create a new schema for Player
const playerSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'A player must have a username'],
        unique: true,
        minlength: [3, 'Username must be at least 3 characters'],
        maxlength: [20, 'Username must be at most 20 characters']
    },
    email: {
        type: String,
        required: [true, 'A player must have an email'],
        unique: true
    },
    password: {
        type: String,
        required: [true, 'A player must have a password'],
        minlength: [6, 'Password must be at least 6 characters']
    },
    role: {
        type: String,
        enum: ['player', 'admin'],
        default: 'player'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// create a new Player model based on playerSchema
const Player = mongoose.model('Player', playerSchema, 'players');

module.exports = Player;
