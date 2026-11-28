const BaseJoi = require('joi');
const sanitizeHtml = require('sanitize-html');

const extension = (joi) => ({
    type: 'string',
    base: joi.string(),
    messages: {
        'string.escapeHTML': '{{#label}} must not include HTML!'
    },
    rules: {
        escapeHTML: {
            validate(value, helpers) {
                const clean = sanitizeHtml(value, {
                    allowedTags: [],
                    allowedAttributes: {},
                });
                if (clean !== value) return helpers.error('string.escapeHTML', { value })
                return clean;
            }
        }
    }
});

const Joi = BaseJoi.extend(extension)

module.exports.bookingSchema = Joi.object({
    booking: Joi.object({
        name: Joi.string().required().escapeHTML(),
        email: Joi.string().email().required().escapeHTML(),
        mobile: Joi.string().required().escapeHTML(),
        type: Joi.string().required().escapeHTML(),
        date: Joi.date().required(),
        location: Joi.string().required().escapeHTML(),
        details: Joi.string().required().escapeHTML()
    }).required()
});

module.exports.companySchema = Joi.object({
    company: Joi.object({
        name: Joi.string().required().escapeHTML(),
        email: Joi.string().email().required().escapeHTML(),
        contact: Joi.number().required(),
        images: Joi.alternatives().try(
            Joi.array().items(Joi.string().escapeHTML().allow('')),
            Joi.object().pattern(
                Joi.string().escapeHTML(),
                Joi.string().escapeHTML().allow('')
            )
        ).optional(),
        description: Joi.string().required().escapeHTML(),
        location: Joi.string().required().escapeHTML(),
    }).required()
});

module.exports.reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().min(1).max(5).required(),
        text: Joi.string().required().escapeHTML()
    }).required()
})