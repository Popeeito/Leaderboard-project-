// One-time migration: backfill reviewer/reviewee references and remove duplicate
// review pairs created before the unique index was introduced.
const { connectToDatabase, formatDatabaseError } = require('../utils/database');
const Player = require('../models/player-model');
const PlayerReview = require('../models/player-review-model');

async function migratePlayerReviewPlayers() {
    try {
        await connectToDatabase();
        console.log('MongoDB connected successfully');

        const players = await Player.find({}, 'username').lean();
        const playerIdsByUsername = {};

        // Map usernames to ids so older review records can be upgraded in place.
        players.forEach((player) => {
            playerIdsByUsername[player.username] = player._id;
        });

        const reviews = await PlayerReview.find().sort({ updatedAt: -1, createdAt: -1 });
        const seenPairs = new Set();
        let updatedCount = 0;
        let deletedDuplicates = 0;

        for (const review of reviews) {
            const reviewerName = (review.reviewerName || review.reviewer || '').trim() || 'Deleted Player';
            const revieweeName = (review.revieweeName || review.reviewee || '').trim() || 'Deleted Player';
            const reviewerId = review.reviewerId || playerIdsByUsername[reviewerName] || null;
            const revieweeId = review.revieweeId || playerIdsByUsername[revieweeName] || null;
            const pairKey = reviewerId && revieweeId ? `${reviewerId}:${revieweeId}` : null;

            // Keep only the most recent review for a reviewer-reviewee pair.
            if (pairKey) {
                if (seenPairs.has(pairKey)) {
                    await PlayerReview.deleteOne({ _id: review._id });
                    deletedDuplicates += 1;
                    continue;
                }

                seenPairs.add(pairKey);
            }

            const update = {};

            if (!review.reviewerName) {
                update.reviewerName = reviewerName;
            }

            if (!review.revieweeName) {
                update.revieweeName = revieweeName;
            }

            if (!review.reviewerId && reviewerId) {
                update.reviewerId = reviewerId;
            }

            if (!review.revieweeId && revieweeId) {
                update.revieweeId = revieweeId;
            }

            if (Object.keys(update).length > 0) {
                await PlayerReview.updateOne({ _id: review._id }, { $set: update });
                updatedCount += 1;
            }
        }

        console.log(`Player review migration complete. Updated ${updatedCount} review(s) and removed ${deletedDuplicates} duplicate review(s).`);
        process.exit(0);
    } catch (error) {
        console.error('Player review migration failed:', formatDatabaseError(error));
        process.exit(1);
    }
}

migratePlayerReviewPlayers();
