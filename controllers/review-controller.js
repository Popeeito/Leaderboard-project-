const Player = require('../models/player-model')
const PlayerReview = require('../models/player-review-model')
const { getCurrentUser } = require('./auth-controller');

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

async function createReview(req,res) {
    const reviewer = req.session.user.username
    const reviewee = req.body.reviewee
    const comments = req.body.comments

    try {
        const newReview = {
            reviewer: reviewer,
            reviewee: reviewee,
            comments: comments
        }
        await PlayerReview.create(newReview)
        res.redirect(`/view-account:username=${reviewee}`)
    } catch (error) {
        console.error("Unable to create review: "+ error)
        res.redirect(`/view-account:username=${reviewee}`)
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

async function editReview(req, res)  {
    const reviewId = req.params.id.replace(':id=','')
    const newComments = req.body.comments
    try {
        await PlayerReview.updateOne({_id:reviewId}, {comments: newComments, createdAt: Date.now()})
        const review = await PlayerReview.findOne({_id:reviewId})
        res.redirect(`/view-account:username=${review.reviewee}`)
    } catch (error) {
        console.error("Unable to edit review: "+ error)
        res.redirect(`/view-account:username=${review.reviewee}`)
    }
}

module.exports = {
    getReviewee,
    getReviewer,
    deleteReview,
    createReview,
    showEditReviewForm,
    editReview
};