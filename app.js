if (process.env.NODE_ENV !== "production") {
    require('dotenv').config();
}

const express = require('express');
const app = express();
app.set('query parser', 'extended');
const path = require('path')
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const flash = require('connect-flash');
const session = require('express-session');
const companyRoutes = require('./routes/company')
const userRoutes = require('./routes/user');
const reviewRoutes = require('./routes/review');
const ExpressError = require('./utils/ExpressError');
const sanitizeV5 = require('./utils/mongoSanitizeV5.js');
const User = require('./models/user')
const Company = require('./models/company')
const passport = require('passport');
const LocalStrategy = require('passport-local');

//MONGOOSE CONNECTION
mongoose.connect('mongodb://localhost:27017/eventApp');
const db = mongoose.connection;
db.on("error", console.error.bind(console, "connection error:"));
db.once("open", () => {
    console.log("Database connected");
});


//APP SETTINGS
app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'))


//MIDDLEWARE
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(sanitizeV5({ replaceWith: '_' }));

app.use(session({
    secret: 'eventappsecret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        // secure:true,
        name: 'eventapp',
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
}))
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use(async (req, res, next) => {
    const usernow = req.user;
    res.locals.currentUser = req.user;
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    res.locals.currentCompany = null;
    if (usernow) {
        const { role } = await User.findById(usernow._id)
        if (role === 'company') {
            const company = await Company.findOne({ owner: req.user._id });
            if (company) {
                res.locals.currentCompany = company._id;
            }
        }
    }
    next();
})

app.use('/companies', companyRoutes)
app.use('/', userRoutes)
app.use('/companies/:id/reviews', reviewRoutes)

app.get('/', (req, res) => {
    res.render('home');
})



app.all('/{*path}', (req, res, next) => {
    next(new ExpressError('Page not found!', 404));
})


app.use((err, req, res, next) => {
    const { statusCode = 500, message = 'Something went wrong!' } = err;
    if (!err.message) err.message = 'Something went wrong!'
    res.status(statusCode).render('error', { err });
})



app.listen(3000, () => {
    console.log("SERVING ON PORT 3000");
})