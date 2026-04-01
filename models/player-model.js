// Players are the main user accounts for the system. Some related collections
// store both references and snapshot names so historical content remains readable.
const mongoose = require('mongoose');
const PlayerReview = require('./player-review-model');
const Announcement = require('./announcement-model');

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
    // Profile views are counted separately from authentication/account data.
    views: {
        type: Number,
        default: 0
    },
});

// When a player is deleted, keep related content but detach broken references.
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

        console.log(`Detached related player references for: ${this.username}`);
    } catch (error) {
        console.error('Error cleaning up player data:', error);
    }
});

const Player = mongoose.model('Player', playerSchema, 'players');

module.exports = Player;
