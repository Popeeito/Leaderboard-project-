const mongoose = require('mongoose');
const PlayerReview = require('./player-review-model')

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

// Middleware to update any other schemas
playerSchema.post('findOneAndUpdate', async function(doc) {
    const update = this.getUpdate();
    const oldUsername = doc.username;
    const newUsername = update.$set.username;

    if (oldUsername !== newUsername) {
        try {
            await PlayerReview.updateMany(
                { reviewer: oldUsername },
                { $set: { reviewer: newUsername } }
            );

            await PlayerReview.updateMany(
                { reviewee: oldUsername },
                { $set: { reviewee: newUsername } }
            );

            console.log(`Updated reviews for player: ${oldUsername} to new username: ${newUsername}`);
        } catch (error) {
            console.error("Error updating reviews:", error);
        }
    }
});

// Middleware to update other schemas in case for player deletion
playerSchema.post('remove', async function(doc) {
    try {
        await PlayerReview.updateMany(
            { reviewer: doc.username },
            { $set: { reviewer: "Deleted Player" } }
        );

        await PlayerReview.updateMany(
            { reviewee: doc.username },
            { $set: { reviewee: "Deleted Player" } }
        );

        console.log(`Updated reviews for player: ${doc.username} to "Deleted Player"`);
    } catch (error) {
        console.error('Error updating related reviews:', error);
    }
});

// create a new Player model based on playerSchema
const Player = mongoose.model('Player', playerSchema, 'players');

module.exports = Player;
