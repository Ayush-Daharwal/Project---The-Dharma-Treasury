const express = require('express');
const path = require('path');
const session = require('express-session');
// Load environment variables from .env file
require('dotenv').config();
// console.log("MONGO_URI from env:", process.env.MONGO_URI);

const MongoDBStore = require('connect-mongodb-session')(session);
const connectDB = require('./config/db');
// Connect to MongoDB
connectDB();

const app = express();
const PORT = process.env.PORT || 3000;

// Configure session store
const store = new MongoDBStore({
    uri: process.env.MONGO_URI,
    collection: 'sessions'
});

// Catch session store errors
store.on('error', function(error) {
  console.error('Session store error:', error);
  // Continue without crashing
});

// Set up session middleware
app.use(session({
  secret: 'vedx_secret_key',
  resave: false,
  saveUninitialized: false,
  store: store,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 // 1 day
  }
}));

// Set EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Parse URL-encoded bodies (for form data)
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Global variables middleware
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.isAuthenticated = req.session.isAuthenticated || false;
  res.locals.successMessage = req.session.successMessage;
  res.locals.errorMessage = req.session.errorMessage;
  
  // Clear flash messages after they've been sent to the template
  delete req.session.successMessage;
  delete req.session.errorMessage;
  
  next();
});

// Import route files
const userRoutes = require('./routes/users');
const donationRoutes = require('./routes/donations');

// Use route files
app.use('/users', userRoutes);
app.use('/donation', donationRoutes);

// Routes
app.get('/', (req, res) => {
    res.render('home');
});

app.get('/home', (req, res) => {
    res.render('home');
});

// Redirect login and register to user routes
app.get('/login', (req, res) => {
    res.redirect('/users/login');
});

app.get('/register', (req, res) => {
    res.redirect('/users/register');
});

app.get('/view-temples', (req, res) => {
    res.render('view-temples');
});

app.get('/library', (req, res) => {
    res.render('library');
});

app.get('/travel', (req, res) => {
    res.render('travel');
});

app.get('/donation-history', (req, res) => {
    res.redirect('/donation/history');
});

app.get('/trust-dashboard', (req, res) => {
    res.render('trust-dashboard');
});

app.get('/volunteer', (req, res) => {
    res.render('volunteer');
});

// Profile route
app.get('/profile', (req, res) => {
    if (req.session.isAuthenticated) {
        res.redirect('/users/profile');
    } else {
        res.redirect('/login');
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 VedX Server is running on http://localhost:${PORT}`);
    console.log(`📁 Views directory: ${path.join(__dirname, 'views')}`);
    console.log(`📁 Public directory: ${path.join(__dirname, 'public')}`);
});

module.exports = app;
