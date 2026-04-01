// Reviews keep both player references and snapshot names so older feedback can
// still be displayed even if one of the linked accounts is later removed.
const mongoose = require('mongoose');

const playerReviewSchema = new mongoose.Schema({
    reviewerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Player',
        default: null
    },
    reviewerName: {
        type: String,
        required: true
    },
    revieweeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Player',
        default: null
    },
    revieweeName: {
        type: String,
        required: true
    },
    comments: {
        type: String,
        trim: true,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    rating: {
        type: Number,
        required: [true, "A review must have a rating."],
        min: [1, "Rating must be at least 1"],
        max: [5, "Rating must be at most 5"]
    }
});

// Limit each reviewer-reviewee pair to one active review record.
playerReviewSchema.index(
    { reviewerId: 1, revieweeId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            reviewerId: { $exists: true, $ne: null },
            revieweeId: { $exists: true, $ne: null }
        }
    }
);

const PlayerReview = mongoose.model('PlayerReview', playerReviewSchema);

module.exports = PlayerReview;
