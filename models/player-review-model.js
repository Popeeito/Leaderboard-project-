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
        type: String,  // Optional comments from the reviewer
        trim: true,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now  // Automatically set the date when the review is created
    },
    updatedAt: {
        type: Date,
        default: Date.now  // Automatically set the date when the review is updated
    },
    rating: {
        type: Number,
        required: [true, "A review must have a rating."],
        min: [1, "Rating must be at least 1"],
        max: [5, "Rating must be at most 5"]
    }
});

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

// Create and export the model
const PlayerReview = mongoose.model('PlayerReview', playerReviewSchema);

module.exports = PlayerReview;
