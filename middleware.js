const ExpressError = require('./utils/ExpressError');
const Company = require('./models/company');
const Booking = require('./models/booking');
const { companySchema, bookingSchema, reviewSchema } = require('./schemas');
const Review = require('./models/review');

module.exports.validateBooking = (req, res, next) => {
    const { error } = bookingSchema.validate(req.body);
    if (error) {
        const msg = error.details.map(el => el.message).join(',')
        throw new ExpressError(msg, 400);
    } else {
        next();
    }
}

module.exports.validateCompany = (req, res, next) => {
    const { error } = companySchema.validate(req.body);
    if (error) {
        const msg = error.details.map(el => el.message).join(',')
        throw new ExpressError(msg, 400);
    } else {
        next();
    }
}

module.exports.validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);
    if (error) {
        const msg = error.details.map(el => el.message).join(',')
        throw new ExpressError(msg, 400);
    } else {
        next();
    }
}

module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.flash('error', 'You must be logged in!');
        return res.redirect('/login');
    }
    next();
}

module.exports.isCustomer = (req, res, next) => {
    if (req.user.role !== 'customer') {
        req.flash('error', 'Sorry you need to be logged in as customer in order to do that');
        return res.redirect('/companies')
    }
    next();
}

module.exports.isCompany = (req, res, next) => {
    if (req.user.role !== 'company') {
        req.flash('error', 'Sorry you need to be a company account holder in order to do that');
        return res.redirect('/companies')
    }
    next();
}

module.exports.isOwner = async (req, res, next) => {
    const company = await Company.findOne({ owner: req.user._id })
    if (!company.owner.equals(req.user._id)) {
        req.flash('error', 'Sorry you are not the owner of this company');
        return res.redirect(`companies/${id}`);
    }
    next();
}

module.exports.isApproved = async (req, res, next) => {
    const { id } = req.params;
    const booking = await Booking.findById(id);
    if (booking.status == 'approved') {
        req.flash('error', "Booking is already approved by company, you can't edit the details!")
        return res.redirect(`/companies/mybookings/${id}`);
    }
    next();
}

module.exports.isReviewAuthor = async (req, res, next) => {
    const { id, reviewId } = req.params;
    const review = await Review.findById(reviewId);
    if (!review.author.equals(req.user._id)) {
        req.flash('error', 'You are not the author of that review!');
        return res.redirect(`/companies/${id}`);
    }
    next();
}

module.exports.isExistingCompany = async (req, res, next) => {
    const existingCompany = await Company.findOne({ owner: req.user._id });
    if (existingCompany) {
        req.flash('error', 'Sorry, you already have a company!');
        return res.redirect('/companies');
    }
    next();
}