const mongoose = require('mongoose');
const LeaderboardEntry = require('./leaderboard-entry-model')

// create a new schema for Score
const scoreSchema = new mongoose.Schema({
    playerName: {
        type: String,
        required: [true, 'A score must have a player name']
    },
    gameName: {
        type: String,
        required: [true, 'A score must have a game name'],
        minlength: [1, 'Game name must be at least 1 character']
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
    }
});

scoreSchema.post('save', async function() {
    try {
        await LeaderboardEntry.create({
            playerName: this.playerName,
            gameName: this.gameName,
            score: this.score,
            difficulty: this.difficulty,
            playedAt: this.playedAt
        });
        console.log(`Leaderboard entry created for new score: ${this.playerName} - ${this.gameName}`);
    } catch (error) {
        console.error("Error creating leaderboard entry from score:", error);
    }
});

scoreSchema.pre('updateOne', async function() {
    const docToUpdate = await this.model.findOne(this.getQuery());
    this._oldDoc = docToUpdate;
});

scoreSchema.post('updateOne', async function() {
    const update = this.getUpdate();
    const oldDoc = this._oldDoc;

    if (!oldDoc) return;

    const newScore = update?.$set?.score ?? update?.score;
    const newPlayerName = update?.$set?.playerName || update?.playerName;
    const newGameName = update?.$set?.gameName || update?.gameName;
    const newDifficulty = update?.$set?.difficulty ?? update?.difficulty;
    const newPlayedAtRaw = update?.$set?.playedAt ?? update?.playedAt;
    const newPlayedAt = newPlayedAtRaw !== undefined ? new Date(newPlayedAtRaw) : undefined;
    const playedAtChanged = newPlayedAt !== undefined && !Number.isNaN(newPlayedAt.getTime()) &&
        newPlayedAt.getTime() !== oldDoc.playedAt.getTime();

    try {
        // Build the leaderboard update object only with changed fields
        const leaderboardUpdate = {};
        if (newScore !== undefined && newScore !== oldDoc.score) 
            leaderboardUpdate.score = newScore;
        if (newPlayerName && newPlayerName !== oldDoc.playerName) 
            leaderboardUpdate.playerName = newPlayerName;
        if (newGameName && newGameName !== oldDoc.gameName) 
            leaderboardUpdate.gameName = newGameName;
        if (newDifficulty && newDifficulty !== oldDoc.difficulty)
            leaderboardUpdate.difficulty = newDifficulty;
        if (playedAtChanged)
            leaderboardUpdate.playedAt = newPlayedAt;

        if (Object.keys(leaderboardUpdate).length === 0) return;

        // Match leaderboard entries using the previous score values so
        // date-based filters and difficulty remain consistent after edits.
        await LeaderboardEntry.updateMany(
            { 
                playerName: oldDoc.playerName,
                gameName: oldDoc.gameName,
                score: oldDoc.score,
                difficulty: oldDoc.difficulty,
                playedAt: oldDoc.playedAt
            },
            { $set: leaderboardUpdate }
        );

        console.log(`Updated leaderboard for score change`);
    } catch (error) {
        console.error("Error updating leaderboard from score:", error);
    }
});

scoreSchema.post('deleteOne', { document: true, query: false }, async function() {
    try {
        await LeaderboardEntry.deleteOne({
            playerName: this.playerName,
            gameName: this.gameName,
            score: this.score
        });
        console.log(`Leaderboard entry deleted for removed score: ${this.playerName} - ${this.gameName}`);
    } catch (error) {
        console.error("Error deleting leaderboard entry from score:", error);
    }
});

// create a new Score model based on scoreSchema
const Score = mongoose.model('Score', scoreSchema, 'scores');

module.exports = Score;
