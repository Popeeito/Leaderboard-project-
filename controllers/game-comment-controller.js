const Game = require('../models/game-model');
const GameComment = require('../models/game-comment-model');

function canManageComment(req, comment) {
    return comment.author === req.session.user.username || req.session.user.role === 'admin';
}

async function showGameComments(req, res) {
    try {
        const game = await Game.findOne({ _id: req.params.id });

        if (!game) {
            return res.render('game-comments', {
                game: null,
                comments: [],
                currentUser: req.session.user.username,
                currentRole: req.session.user.role,
                error: 'Game not found.'
            });
        }

        const comments = await GameComment.find({ gameId: game._id }).sort({ createdAt: -1 });

        res.render('game-comments', {
            game: game,
            comments: comments,
            currentUser: req.session.user.username,
            currentRole: req.session.user.role,
            error: req.query.error || null
        });
    } catch (error) {
        res.render('game-comments', {
            game: null,
            comments: [],
            currentUser: req.session.user.username,
            currentRole: req.session.user.role,
            error: 'Failed to load game comments: ' + error.message
        });
    }
}

async function createGameComment(req, res) {
    try {
        const game = await Game.findOne({ _id: req.params.id });

        if (!game) {
            return res.redirect('/leaderboard');
        }

        const comments = req.body.comments ? req.body.comments.trim() : '';

        if (!comments) {
            const gameComments = await GameComment.find({ gameId: game._id }).sort({ createdAt: -1 });
            return res.render('game-comments', {
                game: game,
                comments: gameComments,
                currentUser: req.session.user.username,
                currentRole: req.session.user.role,
                error: 'Comment is required.'
            });
        }

        await GameComment.create({
            gameId: game._id,
            gameName: game.name,
            author: req.session.user.username,
            comments: comments
        });

        res.redirect(`/games/${game._id}/comments`);
    } catch (error) {
        const game = await Game.findOne({ _id: req.params.id });
        const gameComments = game ? await GameComment.find({ gameId: game._id }).sort({ createdAt: -1 }) : [];

        res.render('game-comments', {
            game: game,
            comments: gameComments,
            currentUser: req.session.user.username,
            currentRole: req.session.user.role,
            error: 'Failed to create comment: ' + error.message
        });
    }
}

async function showEditGameCommentForm(req, res) {
    try {
        const comment = await GameComment.findOne({ _id: req.params.commentId });

        if (!comment) {
            return res.redirect('/leaderboard');
        }

        if (!canManageComment(req, comment)) {
            return res.redirect(`/games/${comment.gameId}/comments?error=You can only edit your own comments unless you are an admin.`);
        }

        res.render('edit-game-comment', { comment: comment, error: null });
    } catch (error) {
        res.redirect('/leaderboard');
    }
}

async function updateGameComment(req, res) {
    let comment;

    try {
        comment = await GameComment.findOne({ _id: req.params.commentId });

        if (!comment) {
            return res.redirect('/leaderboard');
        }

        if (!canManageComment(req, comment)) {
            return res.redirect(`/games/${comment.gameId}/comments?error=You can only edit your own comments unless you are an admin.`);
        }

        const newComments = req.body.comments ? req.body.comments.trim() : '';

        if (!newComments) {
            return res.render('edit-game-comment', { comment: comment, error: 'Comment is required.' });
        }

        await GameComment.updateOne(
            { _id: req.params.commentId },
            { comments: newComments, updatedAt: Date.now() }
        );

        res.redirect(`/games/${comment.gameId}/comments`);
    } catch (error) {
        if (comment) {
            return res.render('edit-game-comment', { comment: comment, error: 'Failed to update comment: ' + error.message });
        }

        res.redirect('/leaderboard');
    }
}

async function deleteGameComment(req, res) {
    try {
        const comment = await GameComment.findOne({ _id: req.params.commentId });

        if (!comment) {
            return res.redirect('/leaderboard');
        }

        if (!canManageComment(req, comment)) {
            return res.redirect(`/games/${comment.gameId}/comments?error=You can only delete your own comments unless you are an admin.`);
        }

        await GameComment.deleteOne({ _id: req.params.commentId });
        res.redirect(`/games/${comment.gameId}/comments`);
    } catch (error) {
        res.redirect('/leaderboard');
    }
}

module.exports = {
    showGameComments,
    createGameComment,
    showEditGameCommentForm,
    updateGameComment,
    deleteGameComment
};
