const Game = require('../models/game-model');
const GameComment = require('../models/game-comment-model');

function canManageComment(req, comment) {
    return comment.author === req.session.user.username || req.session.user.role === 'admin';
}

function buildCommentFormData(source = {}) {
    return {
        comments: source.comments ?? ''
    };
}

async function findGameForComment(comment) {
    if (!comment?.gameId) {
        return null;
    }

    return Game.findById(comment.gameId);
}

async function findGameById(gameId) {
    try {
        return await Game.findById(gameId);
    } catch (error) {
        return null;
    }
}

function getCommentGameLabel(game = null) {
    return game?.name || 'Deleted Game';
}

function buildCommentRedirectPath(comment, game = null) {
    if (game?._id) {
        return `/games/${game._id}/comments`;
    }

    if (comment?.gameId) {
        return `/games/${comment.gameId}/comments`;
    }

    return '/leaderboard';
}

async function renderGameCommentsPage(res, req, game, overrides = {}) {
    const comments = game ? await GameComment.find({ gameId: game._id }).sort({ createdAt: -1 }) : [];

    return res.render('game-comments', {
        game,
        comments,
        currentUser: req.session.user.username,
        currentRole: req.session.user.role,
        error: null,
        commentFormData: buildCommentFormData(),
        ...overrides
    });
}

function renderEditCommentPage(res, comment, overrides = {}) {
    return res.render('edit-game-comment', {
        comment,
        gameName: 'Deleted Game',
        backLink: '/leaderboard',
        error: null,
        formData: buildCommentFormData(comment),
        ...overrides
    });
}

async function showGameComments(req, res) {
    try {
        const game = await findGameById(req.params.id);

        if (!game) {
            return renderGameCommentsPage(res, req, null, {
                error: 'Game not found.'
            });
        }

        return renderGameCommentsPage(res, req, game, {
            error: req.query.error || null
        });
    } catch (error) {
        return renderGameCommentsPage(res, req, null, {
            error: 'Failed to load game comments: ' + error.message
        });
    }
}

async function createGameComment(req, res) {
    const formData = buildCommentFormData({
        comments: req.body.comments ? req.body.comments.trim() : ''
    });

    try {
        const game = await findGameById(req.params.id);

        if (!game) {
            return renderGameCommentsPage(res, req, game, {
                error: 'Game not found.',
                commentFormData: formData
            });
        }

        const comments = formData.comments;

        if (!comments) {
            return renderGameCommentsPage(res, req, game, {
                error: 'Comment is required.',
                commentFormData: formData
            });
        }

        await GameComment.create({
            gameId: game._id,
            author: req.session.user.username,
            comments
        });

        res.redirect(`/games/${game._id}/comments`);
    } catch (error) {
        const game = await findGameById(req.params.id);
        return renderGameCommentsPage(res, req, game, {
            error: 'Failed to create comment: ' + error.message,
            commentFormData: formData
        });
    }
}

async function showEditGameCommentForm(req, res) {
    try {
        const comment = await GameComment.findById(req.params.commentId);

        if (!comment) {
            return renderEditCommentPage(res, null, {
                error: 'Comment not found.'
            });
        }

        const game = await findGameForComment(comment);
        const backLink = buildCommentRedirectPath(comment, game);

        if (!canManageComment(req, comment)) {
            return res.redirect(`${backLink}?error=You can only edit your own comments unless you are an admin.`);
        }

        return renderEditCommentPage(res, comment, {
            gameName: getCommentGameLabel(game),
            backLink
        });
    } catch (error) {
        return renderEditCommentPage(res, null, {
            error: 'Failed to load comment: ' + error.message
        });
    }
}

async function updateGameComment(req, res) {
    const formData = buildCommentFormData({
        comments: req.body.comments ? req.body.comments.trim() : ''
    });

    try {
        const comment = await GameComment.findById(req.params.commentId);

        if (!comment) {
            return renderEditCommentPage(res, null, {
                error: 'Comment not found.'
            });
        }

        const game = await findGameForComment(comment);
        const gameName = getCommentGameLabel(game);
        const backLink = buildCommentRedirectPath(comment, game);

        if (!canManageComment(req, comment)) {
            return res.redirect(`${backLink}?error=You can only edit your own comments unless you are an admin.`);
        }

        const newComments = formData.comments;

        if (!newComments) {
            return renderEditCommentPage(res, comment, {
                error: 'Comment is required.',
                gameName,
                backLink,
                formData
            });
        }

        await GameComment.updateOne(
            { _id: req.params.commentId },
            { comments: newComments, updatedAt: Date.now() }
        );

        res.redirect(backLink);
    } catch (error) {
        try {
            const comment = await GameComment.findById(req.params.commentId);

            if (comment) {
                const game = await findGameForComment(comment);
                return renderEditCommentPage(res, comment, {
                    error: 'Failed to update comment: ' + error.message,
                    gameName: getCommentGameLabel(game),
                    backLink: buildCommentRedirectPath(comment, game),
                    formData
                });
            }
        } catch (lookupError) {
            return renderEditCommentPage(res, null, {
                error: 'Failed to update comment: ' + error.message
            });
        }

        return renderEditCommentPage(res, null, {
            error: 'Failed to update comment: ' + error.message
        });
    }
}

async function deleteGameComment(req, res) {
    try {
        const comment = await GameComment.findById(req.params.commentId);

        if (!comment) {
            return renderEditCommentPage(res, null, {
                error: 'Comment not found.'
            });
        }

        const game = await findGameForComment(comment);
        const backLink = buildCommentRedirectPath(comment, game);

        if (!canManageComment(req, comment)) {
            return res.redirect(`${backLink}?error=You can only delete your own comments unless you are an admin.`);
        }

        await GameComment.deleteOne({ _id: req.params.commentId });
        res.redirect(backLink);
    } catch (error) {
        return renderEditCommentPage(res, null, {
            error: 'Failed to delete comment: ' + error.message
        });
    }
}

module.exports = {
    showGameComments,
    createGameComment,
    showEditGameCommentForm,
    updateGameComment,
    deleteGameComment
};
