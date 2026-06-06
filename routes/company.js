const express = require('express');
const router = express.Router();
const ExpressError = require('../utils/ExpressError')
const Company = require('../models/company');
const Booking = require('../models/booking');
const { validateBooking, validateCompany, isLoggedIn, isCompany, isCustomer, isOwner } = require('../middleware');



router.get('/', async (req, res) => {
    const companies = await Company.find({});
    res.render('home', { companies });
})

router.get('/new', isLoggedIn, isCompany, async (req, res) => {
    const existingCompany = await Company.findOne({ owner: req.user._id });
    if (existingCompany) {
        req.flash('error', 'You already have a company');
        return res.redirect('/companies');
    }
    res.render('company/new');
})

router.post('/new', isLoggedIn, isCompany, async (req, res) => {
    const existingCompany = await Company.findOne({ owner: req.user._id });
    if (existingCompany) {
        req.flash('error', 'You already have a company');
        return res.redirect('/companies');
    }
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

router.put('/mycompany/bookings/:id', async (req, res) => {
    const company = await Company.findOne({ owner: req.user._id }).populate('bookings');
    const { id } = req.params;
    await Booking.findByIdAndUpdate(id, { status: 'approved' });
    req.flash('success', 'Booking approved!');
    res.redirect('/companies/mycompany/bookings');
})

router.get('/:id', async (req, res) => {
    const { id } = req.params;
    const company = await Company.findById(id);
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
    company.bookings.push(booking);
    await booking.save();
    await company.save();
    req.flash('success', 'Booking done successfully!')
    res.redirect(`/companies/${id}`);
})



module.exports = router;