import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'mental_health_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Initialize database tables
const initDatabase = async () => {
  try {
    // Create database if not exists
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });
    
    await connection.query(`CREATE DATABASE IF NOT EXISTS mental_health_db`);
    await connection.end();

    // Users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        role ENUM('user', 'therapist', 'admin') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Therapists table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS therapists (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        specialty VARCHAR(255),
        bio TEXT,
        available_days VARCHAR(255),
        image_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Appointments table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        therapist_id INT NOT NULL,
        therapist_name VARCHAR(255) NOT NULL,
        patient_name VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        appointment_date DATETIME NOT NULL,
        notes TEXT,
        status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (therapist_id) REFERENCES therapists(id) ON DELETE CASCADE
      )
    `);

    // Insert sample therapists
    const [therapists] = await pool.query('SELECT COUNT(*) as count FROM therapists');
    if (therapists[0].count === 0) {
      await pool.query(`
        INSERT INTO therapists (name, specialty, bio, available_days, image_url) VALUES
        ('Dr. Amina K.', 'Clinical Psychologist', 'Specializes in cognitive behavioral therapy and anxiety disorders with 10+ years experience.', 'Mon,Tue,Wed,Thu,Fri', 'https://i.pravatar.cc/150?img=47'),
        ('Mr. Victor M.', 'Marriage Counselor', 'Expert in relationship therapy, family counseling, and conflict resolution.', 'Mon,Wed,Fri,Sat', 'https://i.pravatar.cc/150?img=12'),
        ('Dr. Sarah L.', 'Child Psychologist', 'Focuses on child development, behavioral issues, and family dynamics.', 'Tue,Thu,Sat', 'https://i.pravatar.cc/150?img=45'),
        ('Dr. James R.', 'Psychiatrist', 'Medical doctor specializing in mental health medication management and therapy.', 'Mon,Tue,Thu,Fri', 'https://i.pravatar.cc/150?img=33')
      `);
    }

    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    throw error;
  }
};

export { pool, initDatabase };