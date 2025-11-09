import express from 'express';
import Appointment from '../models/Appointment.js';
import { pool } from '../config/db.js';

const router = express.Router();

// Middleware to check authentication
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
};

// Get all therapists
router.get('/therapists', async (req, res) => {
  try {
    const [therapists] = await pool.query('SELECT * FROM therapists ORDER BY name');
    res.json(therapists);
  } catch (error) {
    console.error('Error fetching therapists:', error);
    res.status(500).json({ error: 'Failed to fetch therapists' });
  }
});

// Create appointment
router.post('/', requireAuth, async (req, res) => {
  try {
    const { therapistId, therapistName, patientName, phone, appointmentDate, notes } = req.body;
    const userId = req.session.userId;

    // Validate appointment date is in the future
    const selectedDate = new Date(appointmentDate);
    const now = new Date();
    
    if (selectedDate <= now) {
      return res.status(400).json({ error: 'Appointment date must be in the future' });
    }

    // Create appointment
    const appointmentId = await Appointment.create({
      userId,
      therapistId,
      therapistName,
      patientName,
      phone,
      appointmentDate,
      notes
    });

    res.status(201).json({ 
      message: 'Appointment booked successfully', 
      appointmentId 
    });
  } catch (error) {
    console.error('Error creating appointment:', error);
    res.status(500).json({ error: 'Failed to book appointment' });
  }
});

// Get user appointments
router.get('/my-appointments', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    const appointments = await Appointment.findByUserId(userId);
    res.json(appointments);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// Cancel appointment
router.patch('/:id/cancel', requireAuth, async (req, res) => {
  try {
    const appointmentId = req.params.id;
    const userId = req.session.userId;

    await Appointment.cancel(appointmentId, userId);
    res.json({ message: 'Appointment cancelled successfully' });
  } catch (error) {
    console.error('Error cancelling appointment:', error);
    res.status(400).json({ error: error.message || 'Failed to cancel appointment' });
  }
});

// Get all appointments (admin)
router.get('/all', requireAuth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.session.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const appointments = await Appointment.getAll();
    res.json(appointments);
  } catch (error) {
    console.error('Error fetching all appointments:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

export default router;