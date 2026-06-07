const express = require('express');
const router = express.Router();
const ExpressError = require('../utils/ExpressError')
const Company = require('../models/company');
const Booking = require('../models/booking');
const { validateBooking, validateCompany, isLoggedIn, isCompany, isCustomer, isOwner, isApproved, isExistingCompany } = require('../middleware');



router.get('/', async (req, res) => {
    const companies = await Company.find({});
    res.render('home', { companies });
})

router.get('/new', isLoggedIn, isCompany, isExistingCompany, async (req, res) => {
    res.render('company/new');
})

router.post('/new', isLoggedIn, isCompany, isExistingCompany, async (req, res) => {
    const company = new Company(req.body.company);
    company.owner = req.user._id;
    await company.save()
    req.flash('success', 'Company created successfully');
    res.redirect(`/companies/${company._id}`);
})

router.get('/mycompany', isLoggedIn, isCompany, async (req, res) => {
    const company = await Company.findOne({ owner: req.user._id });
    res.render('company/myCompany', { company });
})

router.delete('/mycompany', isLoggedIn, isCompany, async (req, res) => {
    const company = await Company.findOne({ owner: req.user._id });
    const id = company._id
    await Company.findByIdAndDelete(id);
    req.flash('success', 'Successfully deleted your company');
    res.redirect('/companies');
})

router.get('/mycompany/edit/:id', isLoggedIn, isOwner, async (req, res) => {
    const { id } = req.params;
    const company = await Company.findById(id);
    if (!company) {
        req.flash('error', 'Cannot find any company');
        return res.redirect('/mycompany');
    }
    res.render('company/edit', { company });
})

router.put('/mycompany/edit/:id', isLoggedIn, isCompany, isOwner, async (req, res) => {
    const { id } = req.params;
    const company = await Company.findByIdAndUpdate(id, { ...req.body.company });
    req.flash('success', 'Successfully edited your company info');
    res.redirect(`/companies/mycompany`);
})

router.get('/mycompany/bookings', isLoggedIn, isCompany, isOwner, async (req, res) => {
    const company = await Company.findOne({ owner: req.user._id }).populate('bookings');
    res.render('company/managebooking', { company })
})

router.get('/mycompany/bookings/:id', isLoggedIn, isCompany, isOwner, async (req, res) => {
    const { id } = req.params;
    const booking = await Booking.findById(id)
    res.render('company/bookingdetails', { booking })
})

router.patch('/mycompany/bookings/:id', isLoggedIn, isCompany, isOwner, async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    await Booking.findByIdAndUpdate(id, { status });
    req.flash('success', `Booking ${status}ed successfully`);
    res.redirect('/companies/mycompany/bookings');
})

router.get('/mybookings', isLoggedIn, isCustomer, async (req, res) => {
    const bookings = await Booking.find({ user: req.user._id }).populate('company');
    res.render('customer/mybookings', { bookings })
})

router.get('/mybookings/:id/edit', isLoggedIn, isCustomer, isApproved, async (req, res) => {
    const { id } = req.params;
    const booking = await Booking.findById(id);
    res.render('customer/editbooking', { booking });
})

router.put('/mybookings/:id/edit', isLoggedIn, isCustomer, async (req, res) => {
    const { id } = req.params;
    await Booking.findByIdAndUpdate(id, { ...req.body.booking });
    req.flash('success', 'Successfully edited your booking');
    res.redirect(`/companies/mybookings`);
})

router.get('/mybookings/:id', async (req, res) => {
    const { id } = req.params;
    const booking = await Booking.findById(id).populate('company');
    res.render('customer/bookingdetails', { booking })
})

router.get('/:id', async (req, res) => {
    const { id } = req.params;
    const company = await Company.findById(id).populate({
        path: 'reviews',
        populate: {
            path: 'author'
        }
    });
    res.render('company/show', { company });
})

router.get('/:id/booking', isLoggedIn, isCustomer, (req, res) => {
    const { id } = req.params;
    res.render('customer/booking', { id });
})

router.post('/:id/booking', isLoggedIn, isCustomer, validateBooking, async (req, res) => {
    const { id } = req.params;
    const company = await Company.findById(id);
    const booking = new Booking(req.body.booking);
    booking.company = company._id;
    booking.user = req.user._id;
    company.bookings.push(booking);
    await booking.save();
    await company.save();
    req.flash('success', 'Booking done successfully!')
    res.redirect(`/companies/${id}`);
})




module.exports = router;