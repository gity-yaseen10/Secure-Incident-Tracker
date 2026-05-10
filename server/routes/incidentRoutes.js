const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
  createIncident,
  getMyIncidents,
  getAllIncidents,
  updateIncident,
  addNote
} = require('../controllers/incidentController');

// User routes
router.post('/', protect, createIncident);
router.get('/my', protect, getMyIncidents);

// Admin routes
router.get('/all', protect, adminOnly, getAllIncidents);
router.put('/:id', protect, adminOnly, updateIncident);
router.post('/:id/notes', protect, adminOnly, addNote);

module.exports = router;