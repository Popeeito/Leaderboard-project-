const fs = require("node:fs/promises");
const mongoose = require('mongoose')

const playerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'A player must have a name']
        
    },
    isbn: {
        type: String,
        required: [true, 'A player must have an isbn call number'],
        unique: true // Primary Key
    },
    score: {
        type: Number,
        default: 0.0
    }
});

const Player = mongoose.model('Player',playerSchema,'players');

// PUBLIC DISPLAY
exports.retrieveAll = function() {
    return Player.find();
};

exports.findByIsbn = function(isbn) {
    return Player.findOne({isbn:isbn});
};

// ADDING PLAYER
exports.addPlayer = function(newPlayer) {
    return Player.create(newPlayer)
}
