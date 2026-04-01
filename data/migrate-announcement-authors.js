// One-time migration: backfill announcement author references and snapshot names
// for databases created before the final reference-based model.
const { connectToDatabase, formatDatabaseError } = require('../utils/database');
const Player = require('../models/player-model');
const Announcement = require('../models/announcement-model');

async function migrateAnnouncementAuthors() {
    try {
        await connectToDatabase();
        console.log('MongoDB connected successfully');

        const players = await Player.find({}, 'username').lean();
        const playerIdsByUsername = {};

        // Build a lookup table so older string usernames can be matched to Player ids.
        players.forEach((player) => {
            playerIdsByUsername[player.username] = player._id;
        });

        const announcements = await Announcement.find();
        let updatedCount = 0;

        for (const announcement of announcements) {
            const update = {};
            const legacyPostedBy = announcement.postedBy ? announcement.postedBy.trim() : '';

            // Preserve a displayable author label even if the legacy document had no reference.
            if (!announcement.authorName) {
                update.authorName = legacyPostedBy || 'Unknown Admin';
            }

            if (!announcement.authorId && legacyPostedBy && playerIdsByUsername[legacyPostedBy]) {
                update.authorId = playerIdsByUsername[legacyPostedBy];
            }

            if (Object.keys(update).length > 0) {
                await Announcement.updateOne({ _id: announcement._id }, { $set: update });
                updatedCount += 1;
            }
        }

        console.log(`Announcement author migration complete. Updated ${updatedCount} announcement(s).`);
        process.exit(0);
    } catch (error) {
        console.error('Announcement author migration failed:', formatDatabaseError(error));
        process.exit(1);
    }
}

migrateAnnouncementAuthors();
