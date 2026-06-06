const ExpressError = require('./utils/ExpressError');
const Company = require('./models/company');
const Booking = require('./models/booking');
const { companySchema, bookingSchema } = require('./schemas')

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
        req.flash('error', 'Sorry you need to be the owner of this company in order to do that');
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