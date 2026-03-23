const express = require('express');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const cors = require('cors');


const userRoutes = require('./routes/userRoutes');
const globalErrHandler = require('./controllers/errorController');
const AppError = require('./utils/appError');
const emailRoutes = require('./routes/emailRoutes');
const outlookRoutes = require('./routes/outlookRoutes');

// Database connection for Vercel/Production
const database = process.env.DATABASE ? process.env.DATABASE.replace('<PASSWORD>', process.env.DATABASE_PASSWORD || '') : null;

if (database) {
    mongoose.connect(database).then(() => {
        console.log('DB connection Successfully!');
    }).catch(err => {
        console.error('DB connection failed:', err.message);
    });
} else {
    console.warn('DATABASE environment variable not found. Skipping DB connection.');
}

const app = express();

// Request logging for debugging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
    next();
});

// Allow Cross-Origin requests
app.use(cors());

// Set security HTTP headers
app.use(helmet());

// Limit request from the same API 
const limiter = rateLimit({
    max: 150,
    windowMs: 60 * 60 * 1000,
    message: 'Too Many Request from this IP, please try again in an hour'
});
app.use('/api', limiter);

// Body parser, reading data from body into req.body
app.use(express.json({
    limit: '15kb'
}));

// Data sanitization against Nosql query injection
app.use(mongoSanitize());

// Data sanitization against XSS(clean user input from malicious HTML code)
app.use(xss());

// Prevent parameter pollution
app.use(hpp());


// Routes
app.get('/', (req, res) => res.status(200).json({ status: 'success', message: 'Snyco Server is running' }));
app.get('/api/v1', (req, res) => res.status(200).json({ status: 'success', message: 'Snyco API v1 is active' }));

app.use('/api/v1/users', userRoutes);
app.use('/api/v1/emails', emailRoutes);
app.use('/api/v1/auth/outlook', outlookRoutes);

// Fallback routes for easier deployment (without /api/v1)
app.use('/auth/outlook', outlookRoutes);
app.use('/users', userRoutes);
app.use('/emails', emailRoutes);

// handle undefined Routes
app.use('*', (req, res, next) => {
    const err = new AppError(404, 'fail', `undefined route: ${req.originalUrl}`);
    next(err);
});

app.use(globalErrHandler);

module.exports = app;