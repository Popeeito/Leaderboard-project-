// Each game comment belongs to one game and records the author's username as a
// lightweight snapshot for display.
const mongoose = require('mongoose');

const gameCommentSchema = new mongoose.Schema({
    gameId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Game',
        required: [true, 'A game comment must belong to a game']
    },
    author: {
        type: String,
        required: [true, 'A game comment must have an author']
    },
    comments: {
        type: String,
        required: [true, 'A game comment must have comments'],
        trim: true
    }
}, { timestamps: true });

const GameComment = mongoose.model('GameComment', gameCommentSchema, 'game_comments');

module.exports = GameComment;
