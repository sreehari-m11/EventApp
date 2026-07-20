const Joi = require('joi');

module.exports.bookingSchema = Joi.object({
    booking: Joi.object({
        name: Joi.string().required(),
        email: Joi.string().email().required(),
        mobile: Joi.string().required(),
        type: Joi.string().required(),
        date: Joi.date().required(),
        location: Joi.string().required(),
        details: Joi.string().required()
    }).required()
});

module.exports.companySchema = Joi.object({
    company: Joi.object({
        name: Joi.string().required(),
        email: Joi.string().email().required(),
        contact: Joi.number().required(),
        images: Joi.alternatives().try(
            Joi.array().items(Joi.string().allow('')),
            Joi.object().pattern(
                Joi.string(),
                Joi.string().allow('')
            )
        ).optional(),
        description: Joi.string().required(),
        location: Joi.string().required(),
    }).required()
});

module.exports.reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().min(1).max(5).required(),
        text: Joi.string().required()
    }).required()
})