const mongoose = require('mongoose');
const Company = require('../models/company');

mongoose.connect('mongodb://localhost:27017/eventApp');
const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => console.log('Database connected'));

const seedCompanies = [
    {
        name: 'SoundWave Events',
        email: 'soundwave@events.com',
        contact: 9876543210,
        image: 'https://picsum.photos/seed/1/400/300',
        description: 'Premium concert and live music event management with world class sound systems.',
        location: 'Kochi, Kerala',
        owner: '6a254cc797c9269effa2731c'
    },
    {
        name: 'Royal Catering Co.',
        email: 'royal@catering.com',
        contact: 9876543211,
        image: 'https://picsum.photos/seed/2/400/300',
        description: 'Authentic Kerala cuisine and premium catering services for all occasions.',
        location: 'Kozhikode, Kerala',
        owner: '6a254cf497c9269effa2731d'
    },
    {
        name: 'Dream Weddings',
        email: 'dream@weddings.com',
        contact: 9876543212,
        image: 'https://picsum.photos/seed/3/400/300',
        description: 'Creating magical wedding experiences tailored to your dream day.',
        location: 'Thrissur, Kerala',
        owner: '6a254d6597c9269effa2731e'
    },
    {
        name: 'Stellar Productions',
        email: 'stellar@productions.com',
        contact: 9876543213,
        image: 'https://picsum.photos/seed/4/400/300',
        description: 'Full scale event production for corporate events and private parties.',
        location: 'Kannur, Kerala',
        owner: '6a254d8697c9269effa2731f'
    },
    {
        name: 'Malabar Events',
        email: 'malabar@events.com',
        contact: 9876543214,
        image: 'https://picsum.photos/seed/5/400/300',
        description: 'Northern Kerala\'s finest event management company for all occasions.',
        location: 'Kasaragod, Kerala',
        owner: '6a254da197c9269effa27320'
    }
];

const seedDB = async () => {
    await Company.deleteMany({});
    for (let c of seedCompanies) {
        const company = new Company(c);
        await company.save();
    }
    console.log('Database seeded!');
    mongoose.connection.close();
}

seedDB();