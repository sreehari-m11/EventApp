const Joi = require('joi');

module.exports.bookingSchema = Joi.object({
    booking: Joi.object({
        name: Joi.string().required(),
        email: Joi.string().required(),
        mobile: Joi.number().required(),
        type: Joi.string().required(),
        date: Joi.date().required(),
        location: Joi.string().required()
    }).required()
});

module.exports.companySchema = Joi.object({
    company: Joi.object({
        name: Joi.string().required(),
        email: Joi.string().required(),
        contact: Joi.number().required(),
        image: Joi.string().required(),
        description: Joi.string().required(),
        location: Joi.string().required(),
        details: Joi.string().required()
    }).required()
});

module.exports.reviewSchema = ({
    review: Joi.object({
        rating: Joi.number().required(),
        text: Joi.string().required()
    }).required()
})