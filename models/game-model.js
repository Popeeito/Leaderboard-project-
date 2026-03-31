const mongoose = require('mongoose');
const LeaderboardEntry = require('./leaderboard-entry-model')
const Score = require('./score-model')
const GameComment = require('./game-comment-model')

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

gameSchema.pre('updateOne', async function() {
    const docToUpdate = await this.model.findOne(this.getQuery());
    this._oldGameName = docToUpdate?.name;
});

gameSchema.post('updateOne', async function() {
    const update = this.getUpdate();
    const newGameName = update?.$set?.name || update?.name;
    const oldGameName = this._oldGameName;

    if (!oldGameName || !newGameName || oldGameName === newGameName) return;

    try {
        await LeaderboardEntry.updateMany(
            { gameName: oldGameName },
            { $set: { gameName: newGameName } }
        );
        await Score.updateMany(
            { gameName: oldGameName },
            { $set: { gameName: newGameName } }
        );
        await GameComment.updateMany(
            { gameName : oldGameName },
            { $set: { gameName: newGameName}}
        );
        console.log(`Updated all records: ${oldGameName} → ${newGameName}`);
    } catch (error) {
        console.error("Error updating game records:", error);
    }
});

gameSchema.post('deleteOne', { document: true, query: false }, async function() {
    try {
        await LeaderboardEntry.deleteMany({ gameName: this.name }); 
        
        await Score.deleteMany({gameName: this.name});

        await GameComment.deleteMany({gameName: this.name});

        console.log(`Deleted all game data: ${this.name}`);
    } catch (error) {
        console.error('Error cleaning up game data:', error);
    }
});

// create a new Game model based on gameSchema
const Game = mongoose.model('Game', gameSchema, 'games');

module.exports = Game;
