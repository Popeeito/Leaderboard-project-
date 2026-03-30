const mongoose = require('mongoose');

const gameCommentSchema = new mongoose.Schema({
    gameId: {
        type: mongoose.Schema.Types.ObjectId,
        required: [true, 'A game comment must belong to a game']
    },
    gameName: {
        type: String,
        required: [true, 'A game comment must have a game name'],
        unique: true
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
