// Announcements keep both a live author reference and a snapshot of the
// username so older posts still display cleanly if an admin account changes.
const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    },
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Player',
        default: null
    },
    authorName: {
        type: String,
        required: true
    },
    category: {
        type: String,
        // Restrict announcements to the categories supported by the UI.
        enum: ['update', 'event', 'maintenance'],
        default: 'update'
    },
    isPinned: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Announcement', announcementSchema);
