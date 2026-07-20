const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const Booking = require('./booking');

const companySchema = new Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    contact: {
        type: Number,
        required: true
    },
    images: [{
        type: String
    }],
    description: {
        type: String
    },
    location: String,
    bookings: [{
        type: Schema.Types.ObjectId,
        ref: 'Booking'
    }],
    owner: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    reviews: [{
        type: Schema.Types.ObjectId,
        ref: 'Review'
    }]
});

companySchema.post('findOneAndDelete', async function (doc) {
    if (doc) {
        await Booking.deleteMany({
            _id: {
                $in: doc.bookings
            }
        });
        await Review.deleteMany({
            _id: {
                $in: doc.reviews
            }
        })
    }
})

module.exports = mongoose.model('Company', companySchema);