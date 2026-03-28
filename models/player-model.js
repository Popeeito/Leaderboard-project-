const mongoose = require('mongoose');
const PlayerReview = require('./player-review-model')
const LeaderboardEntry = require('./leaderboard-entry-model');
const Score = require('./score-model');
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

playerSchema.pre('updateOne', async function() {
    const docToUpdate = await this.model.findOne(this.getQuery());
    this._oldUsername = docToUpdate?.username;
});

playerSchema.post('updateOne', async function() {
    const update = this.getUpdate();
    const newUsername = update?.$set?.username || update?.username;
    const oldUsername = this._oldUsername;

    if (!oldUsername || !newUsername || oldUsername === newUsername) return;

    try {
        await PlayerReview.updateMany(
            { reviewer: oldUsername },
            { $set: { reviewer: newUsername } }
        );
        await PlayerReview.updateMany(
            { reviewee: oldUsername },
            { $set: { reviewee: newUsername } }
        );
        await LeaderboardEntry.updateMany(
            { playerName: oldUsername },
            { $set: { playerName: newUsername } }
        );
        await Score.updateMany(
            { playerName: oldUsername },
            { $set: { playerName: newUsername } }
        );
        await Announcement.updateMany(
            { postedBy: oldUsername },
            { $set: { postedBy: newUsername} }
        );

        console.log(`Updated all records: ${oldUsername} → ${newUsername}`);
    } catch (error) {
        console.error("Error updating records:", error);
    }
});

// Middleware to update other schemas in case for player deletion
playerSchema.post('deleteOne', { document: true, query: false }, async function() {
    try {
        await PlayerReview.updateMany(
            { reviewer: this.username },
            { $set: { reviewer: "Deleted Player" } }
        );

        await PlayerReview.updateMany(
            { reviewee: this.username },
            { $set: { reviewee: "Deleted Player" } }
        );

        await Announcement.updateMany(
            { postedBy: this.username },
            { $set: { postedBy: "Deleted Admin"}}
        );

        await LeaderboardEntry.deleteMany({ playerName: this.username }); // this works
        
        await Score.deleteMany({playerName: this.username});

        console.log(`Deleted score data: ${this.username}`);
    } catch (error) {
        console.error('Error cleaning up player data:', error);
    }
});

// create a new Player model based on playerSchema
const Player = mongoose.model('Player', playerSchema, 'players');

module.exports = Player;
