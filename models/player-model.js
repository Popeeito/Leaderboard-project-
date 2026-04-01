const mongoose = require('mongoose');
const PlayerReview = require('./player-review-model');
const Announcement = require('./announcement-model');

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
    },
        views: {
        type: Number,
        default: 0
    },
});

// Middleware to update other schemas in case for player deletion
playerSchema.post('deleteOne', { document: true, query: false }, async function() {
    try {
        await PlayerReview.updateMany(
            { reviewerId: this._id },
            { $set: { reviewerId: null } }
        );

        await PlayerReview.updateMany(
            { revieweeId: this._id },
            { $set: { revieweeId: null } }
        );

        await Announcement.updateMany(
            { authorId: this._id },
            { $set: { authorId: null } }
        );

        console.log(`Deleted score data: ${this.username}`);
    } catch (error) {
        console.error('Error cleaning up player data:', error);
    }
});

// create a new Player model based on playerSchema
const Player = mongoose.model('Player', playerSchema, 'players');

module.exports = Player;
