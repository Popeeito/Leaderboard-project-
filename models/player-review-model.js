const mongoose = require('mongoose');

const playerReviewSchema = new mongoose.Schema({
    reviewer: {
        type: String,  
        required: [true, "A review must have a reviewer."]
    },
    reviewee: {
        type: String,  
        required: [true, "A review must have a reviewee."]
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

// Create and export the model
const PlayerReview = mongoose.model('PlayerReview', playerReviewSchema);

module.exports = PlayerReview;