// One-time migration: convert legacy game comments from stored game names to
// `gameId` references.
const { connectToDatabase, formatDatabaseError } = require('../utils/database');
const Game = require('../models/game-model');
const GameComment = require('../models/game-comment-model');

async function migrateGameCommentGames() {
    try {
        await connectToDatabase();
        console.log('MongoDB connected successfully');

        const games = await Game.find({}, 'name').lean();
        const gameIdsByName = {};

        // Comments created before the schema cleanup still point to games by name.
        games.forEach((game) => {
            gameIdsByName[game.name] = game._id;
        });

        const comments = await GameComment.find();
        let updatedCount = 0;

        for (const comment of comments) {
            if (comment.gameId) {
                continue;
            }

            const legacyGameName = comment.gameName ? comment.gameName.trim() : '';

            if (!legacyGameName || !gameIdsByName[legacyGameName]) {
                continue;
            }

            await GameComment.updateOne(
                { _id: comment._id },
                { $set: { gameId: gameIdsByName[legacyGameName] } }
            );
            updatedCount += 1;
        }

        console.log(`Game comment migration complete. Updated ${updatedCount} comment(s).`);
        process.exit(0);
    } catch (error) {
        console.error('Game comment migration failed:', formatDatabaseError(error));
        process.exit(1);
    }
}

migrateGameCommentGames();
