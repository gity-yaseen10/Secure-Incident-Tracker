const prisma = require('../config/prisma');

// Create incident
const createIncident = async (req, res) => {
  try {
    const { title, description, category, severity } = req.body;
    
    const incident = await prisma.incident.create({
      data: {
        title,
        description,
        category,
        severity,
        userId: req.user.id
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'INCIDENT_CREATED',
        userId: req.user.id,
        details: `Incident: ${title}`
      }
    });

    res.status(201).json({ message: 'Incident reported successfully', incident });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get my incidents (user)
const getMyIncidents = async (req, res) => {
  try {
    const incidents = await prisma.incident.findMany({
      where: { userId: req.user.id },
      include: { notes: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(incidents);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all incidents (admin)
const getAllIncidents = async (req, res) => {
  try {
    const incidents = await prisma.incident.findMany({
      include: { 
        user: { select: { name: true, email: true } },
        notes: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(incidents);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update incident status (admin)
const updateIncident = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, severity } = req.body;

    const incident = await prisma.incident.update({
      where: { id: parseInt(id) },
      data: { status, severity }
    });

    await prisma.auditLog.create({
      data: {
        action: 'INCIDENT_UPDATED',
        userId: req.user.id,
        details: `Incident ${id} status changed to ${status}`
      }
    });

    res.json({ message: 'Incident updated', incident });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add investigation note (admin)
const addNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    const note = await prisma.investigationNote.create({
      data: {
        content,
        incidentId: parseInt(id)
      }
    });

    res.status(201).json({ message: 'Note added', note });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createIncident, getMyIncidents, getAllIncidents, updateIncident, addNote };