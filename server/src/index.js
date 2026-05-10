const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');

dotenv.config();

const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Rate limiting - max 10 requests per minute on auth routes
const authLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 10,
  message: { message: 'Too many attempts, please try again after a minute' }
});

// Rate limiting - max 100 requests per 15 minutes on all routes
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: 'Too many requests, please try again later' }
});

app.use(generalLimiter);

// Routes
const authRoutes = require('../routes/authRoutes');
const incidentRoutes = require('../routes/incidentRoutes');

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/incidents', incidentRoutes);

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'Incident Tracker API is running!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});