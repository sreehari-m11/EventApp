const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const bookingSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    mobile: {
        type: Number,
        required: true
    },
    //EVENT DETAILS
    type: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    details: {
        type: String,
        required: true
    },
    //BOOKED COMPANY
    company: {
        type: Schema.Types.ObjectId,
        ref: 'Company'
    },
    status: {
        type: String,
        enum: ['submitted', 'approved', 'declined'],
        default: 'submitted'
    },
    //BOOKED BY
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
})

module.exports = mongoose.model('Booking', bookingSchema);