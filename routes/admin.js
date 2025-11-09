import express from 'express';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import { pool } from '../config/db.js';

const router = express.Router();

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  if (req.session.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  next();
};

// Get dashboard statistics
router.get('/stats', requireAdmin, async (req, res) => {
  try {
    const [totalUsers] = await pool.query('SELECT COUNT(*) as count FROM users WHERE role = "user"');
    const [totalTherapists] = await pool.query('SELECT COUNT(*) as count FROM therapists');
    const [totalAppointments] = await pool.query('SELECT COUNT(*) as count FROM appointments');
    const [pendingAppointments] = await pool.query('SELECT COUNT(*) as count FROM appointments WHERE status = "pending"');
    const [confirmedAppointments] = await pool.query('SELECT COUNT(*) as count FROM appointments WHERE status = "confirmed"');
    const [cancelledAppointments] = await pool.query('SELECT COUNT(*) as count FROM appointments WHERE status = "cancelled"');

    // Get recent appointments
    const [recentAppointments] = await pool.query(`
      SELECT a.*, u.email, u.name as user_name 
      FROM appointments a
      JOIN users u ON a.user_id = u.id
      ORDER BY a.created_at DESC
      LIMIT 10
    `);

    res.json({
      stats: {
        totalUsers: totalUsers[0].count,
        totalTherapists: totalTherapists[0].count,
        totalAppointments: totalAppointments[0].count,
        pendingAppointments: pendingAppointments[0].count,
        confirmedAppointments: confirmedAppointments[0].count,
        cancelledAppointments: cancelledAppointments[0].count
      },
      recentAppointments
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Get all appointments
router.get('/appointments', requireAdmin, async (req, res) => {
  try {
    const [appointments] = await pool.query(`
      SELECT a.*, u.email, u.name as user_name, t.specialty
      FROM appointments a
      JOIN users u ON a.user_id = u.id
      JOIN therapists t ON a.therapist_id = t.id
      ORDER BY a.appointment_date DESC
    `);

    res.json(appointments);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// Get all users
router.get('/users', requireAdmin, async (req, res) => {
  try {
    const [users] = await pool.query(`
      SELECT id, name, email, phone, role, created_at 
      FROM users 
      ORDER BY created_at DESC
    `);

    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Update appointment status
router.patch('/appointments/:id/status', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    await pool.query(
      'UPDATE appointments SET status = ? WHERE id = ?',
      [status, id]
    );

    res.json({ message: 'Appointment status updated successfully' });
  } catch (error) {
    console.error('Error updating appointment:', error);
    res.status(500).json({ error: 'Failed to update appointment' });
  }
});

// Delete appointment
router.delete('/appointments/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query('DELETE FROM appointments WHERE id = ?', [id]);

    res.json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    console.error('Error deleting appointment:', error);
    res.status(500).json({ error: 'Failed to delete appointment' });
  }
});

// Add new therapist
router.post('/therapists', requireAdmin, async (req, res) => {
  try {
    const { name, specialty, bio, available_days, image_url } = req.body;

    if (!name || !specialty) {
      return res.status(400).json({ error: 'Name and specialty are required' });
    }

    const [result] = await pool.query(
      'INSERT INTO therapists (name, specialty, bio, available_days, image_url) VALUES (?, ?, ?, ?, ?)',
      [name, specialty, bio, available_days, image_url]
    );

    res.status(201).json({ 
      message: 'Therapist added successfully', 
      therapistId: result.insertId 
    });
  } catch (error) {
    console.error('Error adding therapist:', error);
    res.status(500).json({ error: 'Failed to add therapist' });
  }
});

// Update therapist
router.put('/therapists/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, specialty, bio, available_days, image_url } = req.body;

    await pool.query(
      'UPDATE therapists SET name = ?, specialty = ?, bio = ?, available_days = ?, image_url = ? WHERE id = ?',
      [name, specialty, bio, available_days, image_url, id]
    );

    res.json({ message: 'Therapist updated successfully' });
  } catch (error) {
    console.error('Error updating therapist:', error);
    res.status(500).json({ error: 'Failed to update therapist' });
  }
});

// Delete therapist
router.delete('/therapists/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if therapist has appointments
    const [appointments] = await pool.query(
      'SELECT COUNT(*) as count FROM appointments WHERE therapist_id = ? AND status != "cancelled"',
      [id]
    );

    if (appointments[0].count > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete therapist with active appointments' 
      });
    }

    await pool.query('DELETE FROM therapists WHERE id = ?', [id]);

    res.json({ message: 'Therapist deleted successfully' });
  } catch (error) {
    console.error('Error deleting therapist:', error);
    res.status(500).json({ error: 'Failed to delete therapist' });
  }
});

// Get all therapists (with admin view)
router.get('/therapists', requireAdmin, async (req, res) => {
  try {
    const [therapists] = await pool.query('SELECT * FROM therapists ORDER BY name');
    res.json(therapists);
  } catch (error) {
    console.error('Error fetching therapists:', error);
    res.status(500).json({ error: 'Failed to fetch therapists' });
  }
});

// Update user role
router.patch('/users/:id/role', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['user', 'admin', 'therapist'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);

    res.json({ message: 'User role updated successfully' });
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

// Delete user
router.delete('/users/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent deleting self
    if (parseInt(id) === req.session.userId) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    await pool.query('DELETE FROM users WHERE id = ?', [id]);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

export default router;