const Player = require('../models/player-model')
const PlayerReview = require('../models/player-review-model')

async function getReviewee(reviewee) {
    try {
        const reviews = await PlayerReview.find();
        let revieweeReviews = []
        reviews.forEach(review => {
            if (review.reviewee === reviewee) {
                revieweeReviews.push(review)
            }
        })
        return revieweeReviews
    } catch (error) {
        console.error('Unable to get reviews: '+ error)
    }
}

async function getReviewer(reviewer) {
    try {
        const reviews = await PlayerReview.find()
        let reviewerReviews = []
        reviews.forEach(review => {
            if (review.reviewer === reviewer) {
                reviewerReviews.push(review)
            }
        })
        return reviewerReviews
    } catch (error) {
        console.error('Unable to get reviews: '+ error)
    }
}

async function createReview(req, res) {
    const reviewer = req.session.user.username;
    const reviewee = req.body.reviewee;
    const comments = req.body.comments;
    const rating = Number(req.body.rating);

    if (!rating || rating < 1 || rating > 5) {
        return res.redirect(`/view-account/${reviewee}`);
    }

    try {
        await PlayerReview.create({ reviewer, reviewee, comments, rating });
        res.redirect(`/view-account/${reviewee}`);
    } catch (error) {
        console.error("Unable to create review: " + error);
        res.redirect(`/view-account/${reviewee}`);
    }
}

async function deleteReview(req, res) {
    try {
        const review = await PlayerReview.findOne({ _id: req.params.id });

        if (!review) {
            return res.redirect('/account');
        }

        const isReviewee = review.reviewee === req.session.user.username;
        const isAdmin = req.session.user.role === 'admin';

        if (!isReviewee && !isAdmin) {
            return res.redirect(`/account`); 
        }
        
        await PlayerReview.deleteOne({_id: req.params.id})

        if (req.session.user.username !== review.reviewer) {
            return res.redirect(`/view-account/${review.reviewee}`)
        } else {
        res.redirect('/account')
        }
    } catch (error) {
        console.error('Unable to delete review: '+ error)
        res.redirect('/account')
    }
}

async function showEditReviewForm(req, res) {
    const reviewId = req.params.id
    try {
        const review = await PlayerReview.findOne({_id: reviewId})

        if (!review) {
            return res.redirect('/account')
        }

        const isReviewer = review.reviewer === req.session.user.username;
        const isAdmin = req.session.user.role === 'admin';

        if (!isReviewer && !isAdmin) {
            return res.redirect(`/view-account/${review.reviewee}`);
        }

        res.render('edit-review', {review, error:null})
    } catch (error) {
        console.error("Unable to retrieve review: "+ error)
        res.redirect(`/account`)
    }
}

async function editReview(req, res) {
    const reviewId = req.params.id;
    const newComments = req.body.comments;
    const newRating = Number(req.body.rating);

    try {
        // Fetch the review first to check ownership
        const review = await PlayerReview.findOne({ _id: reviewId });

        if (!review) {
            return res.redirect(`/view-account/${review.reviewee}`);
        }

        const isReviewer = review.reviewer === req.session.user.username;
        const isAdmin = req.session.user.role === 'admin';

        if (!isReviewer && !isAdmin) {
            return res.redirect(`/view-account/${review.reviewee}`); 
        }

        await PlayerReview.updateOne(
            { _id: reviewId },
            { comments: newComments, rating: newRating, updatedAt: Date.now() }
        );

        res.redirect(`/view-account/${review.reviewee}`);
    } catch (error) {
        console.error("Unable to edit review: " + error);
        res.redirect('/account');
    }
}

async function getAverageRating(reviewee) {
    try {
        const reviews = await PlayerReview.find();
        if (reviews.length === 0) {
            return null
        };
        let totalRating = 0
        let count = 0
        reviews.forEach((review) => {
            if (review.reviewee === reviewee) {
                totalRating += review.rating
                count ++
            }
        })
        if (count===0) {
            return null
        }

        return (totalRating /count).toFixed(1);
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
