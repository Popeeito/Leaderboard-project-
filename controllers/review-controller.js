const Player = require('../models/player-model');
const PlayerReview = require('../models/player-review-model');

function getReferenceId(reference) {
    if (!reference) {
        return null;
    }

    if (reference._id) {
        return String(reference._id);
    }

    return String(reference);
}

function getReferenceUsername(reference) {
    return reference && reference.username ? reference.username : null;
}

function getPlayerIdentity(player) {
    if (!player) {
        return { id: null, username: '' };
    }

    return {
        id: getReferenceId(player._id || player.id || player),
        username: player.username || ''
    };
}

function buildReviewPlayerQuery(player, idField) {
    const identity = getPlayerIdentity(player);

    if (!identity.id) {
        return null;
    }

    return { [idField]: identity.id };
}

function getReviewerDisplayName(review) {
    return review.reviewerName || getReferenceUsername(review.reviewerId) || 'Deleted Player';
}

function getRevieweeDisplayName(review) {
    return review.revieweeName || getReferenceUsername(review.revieweeId) || 'Deleted Player';
}

function normalizeReview(review) {
    const normalized = review.toObject ? review.toObject() : { ...review };

    normalized.reviewerDisplayName = getReviewerDisplayName(normalized);
    normalized.revieweeDisplayName = getRevieweeDisplayName(normalized);
    normalized.reviewerProfileUsername = getReferenceUsername(normalized.reviewerId);
    normalized.revieweeProfileUsername = getReferenceUsername(normalized.revieweeId);
    normalized.reviewerOwnerId = getReferenceId(normalized.reviewerId);
    normalized.revieweeOwnerId = getReferenceId(normalized.revieweeId);

    return normalized;
}

function getReviewRedirectPath(review) {
    const normalized = normalizeReview(review);

    if (normalized.revieweeProfileUsername) {
        return `/view-account/${normalized.revieweeProfileUsername}`;
    }

    return '/account';
}

function isReviewReceivedByUser(review, user) {
    const revieweeOwnerId = getReferenceId(review.revieweeId);

    return Boolean(revieweeOwnerId && String(revieweeOwnerId) === String(user.id));
}

async function findReviewRelatedPlayer(review, side) {
    const idField = side === 'reviewer' ? 'reviewerId' : 'revieweeId';
    const playerId = getReferenceId(review[idField]);

    if (playerId) {
        return Player.findById(playerId);
    }

    return null;
}

function canManageReview(req, review) {
    const reviewerOwnerId = getReferenceId(review.reviewerId);

    if (reviewerOwnerId && reviewerOwnerId === String(req.session.user.id)) {
        return true;
    }

    return req.session.user.role === 'admin';
}

async function renderOwnAccountPage(res, req, overrides = {}) {
    const player = await Player.findOne({ _id: req.session.user.id });
    const reviews = player ? await getReviewee(player) : [];
    const averageRating = player ? await getAverageRating(player) : null;

    return res.render('account', {
        player,
        reviews,
        averageRating,
        currentUserId: String(req.session.user.id),
        currentUser: req.session.user.username,
        currentRole: req.session.user.role,
        error: null,
        ...overrides
    });
}

async function renderRevieweePage(res, req, revieweePlayer, overrides = {}) {
    const player = revieweePlayer ? await Player.findOne({ _id: revieweePlayer._id || revieweePlayer.id || revieweePlayer }) : null;
    const reviews = player ? await getReviewee(player) : [];
    const averageRating = player ? await getAverageRating(player) : null;

    return res.render('view-account', {
        player,
        reviews,
        averageRating,
        currentUserId: String(req.session.user.id),
        currentUser: req.session.user.username,
        currentRole: req.session.user.role,
        error: null,
        reviewError: null,
        reviewFormData: {
            rating: '',
            comments: ''
        },
        ...overrides
    });
}

async function renderReviewEditPage(res, review, overrides = {}) {
    const reviewViewModel = normalizeReview(review);

    return res.render('edit-review', {
        review: reviewViewModel,
        backLink: getReviewRedirectPath(reviewViewModel),
        error: null,
        formData: {
            rating: review?.rating || '',
            comments: review?.comments || ''
        },
        ...overrides
    });
}

async function getReviewee(revieweePlayer) {
    try {
        const query = buildReviewPlayerQuery(revieweePlayer, 'revieweeId');

        if (!query) {
            return [];
        }

        const reviews = await PlayerReview.find(query)
            .populate('reviewerId', 'username')
            .populate('revieweeId', 'username')
            .sort({ updatedAt: -1, createdAt: -1 })
            .lean();

        return reviews.map(normalizeReview);
    } catch (error) {
        console.error('Unable to get reviews: ' + error);
        return [];
    }
}

async function getReviewer(reviewerPlayer) {
    try {
        const query = buildReviewPlayerQuery(reviewerPlayer, 'reviewerId');

        if (!query) {
            return [];
        }

        const reviews = await PlayerReview.find(query)
            .populate('reviewerId', 'username')
            .populate('revieweeId', 'username')
            .sort({ updatedAt: -1, createdAt: -1 })
            .lean();

        return reviews.map(normalizeReview);
    } catch (error) {
        console.error('Unable to get reviews: ' + error);
        return [];
    }
}

async function createReview(req, res) {
    let revieweePlayer = null;
    const formData = {
        rating: req.body.rating || '',
        comments: req.body.comments ? req.body.comments.trim() : ''
    };

    try {
        const comments = formData.comments;
        const rating = Number(req.body.rating);
        const revieweeId = req.body.revieweeId ? req.body.revieweeId.trim() : '';
        const reviewerPlayer = await Player.findOne({ _id: req.session.user.id });

        if (!reviewerPlayer || !revieweeId) {
            return renderOwnAccountPage(res, req, {
                error: 'Review target is required.'
            });
        }

        revieweePlayer = await Player.findById(revieweeId);

        if (!revieweePlayer) {
            return renderOwnAccountPage(res, req, {
                error: 'Reviewee account not found.'
            });
        }

        if (String(reviewerPlayer._id) === String(revieweePlayer._id)) {
            return renderRevieweePage(res, req, revieweePlayer, {
                reviewError: 'You cannot review your own account.',
                reviewFormData: formData
            });
        }

        if (!comments) {
            return renderRevieweePage(res, req, revieweePlayer, {
                reviewError: 'Comments are required.',
                reviewFormData: formData
            });
        }

        if (!rating || rating < 1 || rating > 5) {
            return renderRevieweePage(res, req, revieweePlayer, {
                reviewError: 'Rating must be between 1 and 5.',
                reviewFormData: formData
            });
        }

        const existingReview = await PlayerReview.findOne({
            reviewerId: reviewerPlayer._id,
            revieweeId: revieweePlayer._id
        }).sort({ updatedAt: -1, createdAt: -1 });

        const reviewData = {
            reviewerId: reviewerPlayer._id,
            reviewerName: reviewerPlayer.username,
            revieweeId: revieweePlayer._id,
            revieweeName: revieweePlayer.username,
            comments,
            rating,
            updatedAt: Date.now()
        };

        if (existingReview) {
            await PlayerReview.updateOne(
                { _id: existingReview._id },
                { $set: reviewData }
            );
        } else {
            await PlayerReview.create(reviewData);
        }

        res.redirect(`/view-account/${revieweePlayer.username}`);
    } catch (error) {
        console.error("Unable to create review: " + error);

        if (revieweePlayer) {
            return renderRevieweePage(res, req, revieweePlayer, {
                reviewError: 'Unable to create review: ' + error.message,
                reviewFormData: formData
            });
        }

        return renderOwnAccountPage(res, req, {
            error: 'Unable to create review: ' + error.message
        });
    }
}

async function deleteReview(req, res) {
    try {
        const review = await PlayerReview.findOne({ _id: req.params.id })
            .populate('reviewerId', 'username')
            .populate('revieweeId', 'username');

        if (!review) {
            return renderOwnAccountPage(res, req, {
                error: 'Review not found.'
            });
        }

        if (!canManageReview(req, review)) {
            const revieweePlayer = await findReviewRelatedPlayer(review, 'reviewee');

            if (isReviewReceivedByUser(review, req.session.user) || !revieweePlayer) {
                return renderOwnAccountPage(res, req, {
                    error: 'You can only delete your own reviews unless you are an admin.'
                });
            }

            return renderRevieweePage(res, req, revieweePlayer, {
                error: 'You can only delete your own reviews unless you are an admin.'
            });
        }

        const redirectPath = getReviewRedirectPath(review);
        const isCurrentUsersReceivedReview = isReviewReceivedByUser(review, req.session.user);

        await review.deleteOne();

        if (isCurrentUsersReceivedReview) {
            return res.redirect('/account');
        }

        res.redirect(redirectPath);
    } catch (error) {
        console.error('Unable to delete review: ' + error);
        return renderOwnAccountPage(res, req, {
            error: 'Unable to delete review: ' + error.message
        });
    }
}

async function showEditReviewForm(req, res) {
    const reviewId = req.params.id;
    try {
        const review = await PlayerReview.findOne({ _id: reviewId })
            .populate('reviewerId', 'username')
            .populate('revieweeId', 'username');

        if (!review) {
            return renderOwnAccountPage(res, req, {
                error: 'Review not found.'
            });
        }

        if (!canManageReview(req, review)) {
            const revieweePlayer = await findReviewRelatedPlayer(review, 'reviewee');

            if (isReviewReceivedByUser(review, req.session.user) || !revieweePlayer) {
                return renderOwnAccountPage(res, req, {
                    error: 'You can only edit your own reviews unless you are an admin.'
                });
            }

            return renderRevieweePage(res, req, revieweePlayer, {
                error: 'You can only edit your own reviews unless you are an admin.'
            });
        }

        return renderReviewEditPage(res, review);
    } catch (error) {
        console.error('Unable to retrieve review: ' + error);
        return renderOwnAccountPage(res, req, {
            error: 'Unable to retrieve review: ' + error.message
        });
    }
}

async function editReview(req, res) {
    const reviewId = req.params.id;
    const newComments = req.body.comments ? req.body.comments.trim() : '';
    const newRating = Number(req.body.rating);
    let review;

    try {
        review = await PlayerReview.findOne({ _id: reviewId })
            .populate('reviewerId', 'username')
            .populate('revieweeId', 'username');

        if (!review) {
            return renderOwnAccountPage(res, req, {
                error: 'Review not found.'
            });
        }

        if (!canManageReview(req, review)) {
            const revieweePlayer = await findReviewRelatedPlayer(review, 'reviewee');

            if (isReviewReceivedByUser(review, req.session.user) || !revieweePlayer) {
                return renderOwnAccountPage(res, req, {
                    error: 'You can only edit your own reviews unless you are an admin.'
                });
            }

            return renderRevieweePage(res, req, revieweePlayer, {
                error: 'You can only edit your own reviews unless you are an admin.'
            });
        }

        if (!newComments) {
            return renderReviewEditPage(res, review, {
                error: 'Comments are required.',
                formData: {
                    rating: req.body.rating || '',
                    comments: newComments
                }
            });
        }

        if (!newRating || newRating < 1 || newRating > 5) {
            return renderReviewEditPage(res, review, {
                error: 'Rating must be between 1 and 5.',
                formData: {
                    rating: req.body.rating || '',
                    comments: newComments
                }
            });
        }

        const reviewerPlayer = await findReviewRelatedPlayer(review, 'reviewer');
        const revieweePlayer = await findReviewRelatedPlayer(review, 'reviewee');
        const updateData = {
            comments: newComments,
            rating: newRating,
            updatedAt: Date.now(),
            reviewerName: review.reviewerName || reviewerPlayer?.username || 'Deleted Player',
            revieweeName: review.revieweeName || revieweePlayer?.username || 'Deleted Player'
        };

        if (reviewerPlayer) {
            updateData.reviewerId = reviewerPlayer._id;
        }

        if (revieweePlayer) {
            updateData.revieweeId = revieweePlayer._id;
        }

        await PlayerReview.updateOne(
            { _id: reviewId },
            {
                $set: updateData
            }
        );

        res.redirect(getReviewRedirectPath(review));
    } catch (error) {
        console.error('Unable to edit review: ' + error);

        if (review) {
            return renderReviewEditPage(res, review, {
                error: 'Unable to edit review: ' + error.message,
                formData: {
                    rating: req.body.rating || '',
                    comments: newComments
                }
            });
        }

        return renderOwnAccountPage(res, req, {
            error: 'Unable to edit review: ' + error.message
        });
    }
}

async function getAverageRating(revieweePlayer) {
    try {
        const query = buildReviewPlayerQuery(revieweePlayer, 'revieweeId');

        if (!query) {
            return null;
        }

        const reviews = await PlayerReview.find(query).select('rating');
        if (reviews.length === 0) {
            return null;
        }

        let totalRating = 0;
        reviews.forEach((review) => {
            totalRating += review.rating;
        });

        return (totalRating / reviews.length).toFixed(1);
    } catch (error) {
        console.error('Unable to get average rating: ' + error);
        return null;
    }
}

module.exports = {
    getReviewee,
    getReviewer,
    deleteReview,
    createReview,
    showEditReviewForm,
    editReview,
    getAverageRating
};
