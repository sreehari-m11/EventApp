const express = require('express');
const router = express.Router();
const ExpressError = require('../utils/ExpressError')
const User = require('../models/user');
const passport = require('passport')



router.get('/register', (req, res) => {
    res.render('user/register');
})

router.post('/register', async (req, res) => {
    const { username, email, password, role } = req.body;
    const user = new User({ username, email, role });
    const registeredUser = await User.register(user, password);
    req.login(registeredUser, err => {
        if (err) return next(err);
        req.flash('success', 'Welcome to EventApp!');
        res.redirect('/companies');
    })
})

router.get('/login', (req, res) => {
    res.render('user/login');
})

router.post('/login',
    passport.authenticate('local', {
        failureRedirect: '/login',
        failureFlash: true
    }),
    (req, res) => {
        req.flash('success', 'Welcome back');
        res.redirect('/companies');
    })

router.get('/logout', (req, res) => {
    req.logout(err => {
        if (err) return next(err);
        req.flash('success', 'Logged out successfully!')
        res.redirect('/companies');
    })
})


module.exports = router;