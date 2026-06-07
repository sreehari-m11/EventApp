const express = require('express');
const router = express.Router({ mergeParams: true });
const Company = require('../models/company');
const Review = require('../models/review');
const { isLoggedIn, isReviewAuthor } = require('../middleware')


router.post('/', isLoggedIn, async (req, res) => {
    const { id } = req.params;
    const company = await Company.findById(id);
    const review = new Review(req.body.review);
    review.author = req.user._id;
    company.reviews.push(review);
    await review.save();
    await company.save();
    req.flash('success', 'Review posted successfully');
    res.redirect(`/companies/${id}`);
})

router.delete('/:reviewId', isLoggedIn, isReviewAuthor, async (req, res) => {
    const { id, reviewId } = req.params;
    await Company.findByIdAndUpdate(id, { $pull: { reviews: reviewId } })
    await Review.findByIdAndDelete(reviewId);
    req.flash('success', 'Deleted your review');
    res.redirect(`/companies/${req.params.id}`);
})


module.exports = router;