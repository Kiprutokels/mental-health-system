import { pool } from '../config/db.js';

class Appointment {
  static async create({ userId, therapistId, therapistName, patientName, phone, appointmentDate, notes }) {
    const [result] = await pool.query(
      `INSERT INTO appointments (user_id, therapist_id, therapist_name, patient_name, phone, appointment_date, notes, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [userId, therapistId, therapistName, patientName, phone, appointmentDate, notes]
    );
    return result.insertId;
  }

  static async findByUserId(userId) {
    const [rows] = await pool.query(
      `SELECT a.*, t.specialty, t.image_url as therapist_image 
       FROM appointments a
       LEFT JOIN therapists t ON a.therapist_id = t.id
       WHERE a.user_id = ? 
       ORDER BY a.appointment_date DESC`,
      [userId]
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query('SELECT * FROM appointments WHERE id = ?', [id]);
    return rows[0];
  }

  static async cancel(id, userId) {
    const appointment = await this.findById(id);
    
    if (!appointment) {
      throw new Error('Appointment not found');
    }

    // Check if appointment is at least 24 hours away
    const appointmentDate = new Date(appointment.appointment_date);
    const now = new Date();
    const hoursDifference = (appointmentDate - now) / (1000 * 60 * 60);

    if (hoursDifference < 24) {
      throw new Error('Cannot cancel appointment less than 24 hours before scheduled time');
    }

    const [result] = await pool.query(
      'UPDATE appointments SET status = ? WHERE id = ? AND user_id = ?',
      ['cancelled', id, userId]
    );
    return result.affectedRows > 0;
  }

  static async getAll() {
    const [rows] = await pool.query(
      `SELECT a.*, t.specialty, t.image_url as therapist_image, u.email as user_email
       FROM appointments a
       LEFT JOIN therapists t ON a.therapist_id = t.id
       LEFT JOIN users u ON a.user_id = u.id
       ORDER BY a.appointment_date DESC`
    );
    return rows;
  }
}

export default Appointment;