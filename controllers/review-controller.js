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
        return res.redirect(`/view-account:username=${reviewee}`);
    }

    try {
        await PlayerReview.create({ reviewer, reviewee, comments, rating });
        res.redirect(`/view-account:username=${reviewee}`);
    } catch (error) {
        console.error("Unable to create review: " + error);
        res.redirect(`/view-account:username=${reviewee}`);
    }
}

async function deleteReview(req, res) {
    try {
        await PlayerReview.deleteOne({_id: req.params.id.replace(':id=','')})
        res.redirect('/account')
    } catch (error) {
        console.error('Unable to delete review: '+ error)
        res.redirect('/account')
    }
}

async function showEditReviewForm(req, res) {
    const reviewId = req.params.id.replace(':id=','')
    try {
        const review = await PlayerReview.findOne({_id: reviewId})
        res.render('edit-review', {review, error:null})
    } catch (error) {
        console.error("Unable to retrieve review: "+ error)
        res.redirect(`/account`)
    }
}

async function editReview(req, res) {
    const reviewId = req.params.id.replace(':id=', '');
    const newComments = req.body.comments;
    const newRating = Number(req.body.rating);

    try {
        await PlayerReview.updateOne(
            { _id: reviewId },
            { comments: newComments, rating: newRating }
        );
        const review = await PlayerReview.findOne({ _id: reviewId });
        res.redirect(`/view-account:username=${review.reviewee}`);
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