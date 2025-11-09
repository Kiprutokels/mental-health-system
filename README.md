# 🧠 PsychCare - Mental Health Management System

A comprehensive web-based platform for managing mental health consultations, appointments, and therapist connections with a powerful admin dashboard.

## ✨ Features

### For Users
- 🔐 **Secure Authentication** - Register and login with bcrypt password hashing
- 👥 **Therapist Directory** - Browse qualified mental health professionals
- 📅 **Appointment Booking** - Schedule sessions with preferred therapists
- 📋 **Appointment Management** - View and manage your appointments
- ❌ **Smart Cancellation** - Cancel appointments with 24-hour advance notice requirement
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices

### For Administrators
- 📊 **Dashboard Analytics** - Real-time statistics and insights
- 👤 **User Management** - View, edit roles, and manage users
- 🩺 **Therapist Management** - Add, edit, and remove therapists
- 📅 **Appointment Oversight** - View all appointments, confirm or cancel
- 📈 **Statistical Overview** - Track platform usage and metrics
- 🔧 **Full CRUD Operations** - Complete control over platform data

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Backend**: Node.js with Express.js (ES Modules)
- **Database**: MySQL
- **Authentication**: Express-session with bcrypt
- **Architecture**: RESTful API

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

## 🚀 Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd mental-health-system
2. Install dependencies
npm install
3. Set up MySQL Database
The application will automatically create the database and tables. Just ensure MySQL is running.

4. Configure Environment Variables
Create a .env file in the root directory:

PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=mental_health_db

SESSION_SECRET=your-super-secret-key-change-this
CLIENT_URL=http://localhost:3000
5. Start the Server
Copynpm start
Or for development with auto-reload:

Copynpm run dev
6. Access the Application
Open your browser and navigate to:

http://localhost:3000
7. Create Admin Account
Option 1: Register and manually update in database

Register a normal account
Open MySQL and run:
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
Option 2: Direct SQL insert

INSERT INTO users (name, email, password, role) 
VALUES ('Admin User', 'admin@psychcare.com', '$2b$10$YourHashedPasswordHere', 'admin');
Then access admin panel at: http://localhost:3000/admin.html

📁 Project Structure
mental-health-system/
├── ✅ config/
│   └── ✅ db.js                 # Database configuration & initialization
├── ✅ models/
│   ├── ✅ User.js              # User model with auth methods
│   └── ✅ Appointment.js       # Appointment model with business logic
├── ✅ routes/
│   ├── ✅ auth.js              # Authentication endpoints
│   ├── ✅ appointments.js      # Appointment CRUD endpoints
│   └── ✅ admin.js             # Admin panel endpoints
├── ✅ public/
│   ├── ✅ index.html           # Homepage
│   ├── ✅ register.html        # User registration
│   ├── ✅ login.html           # User login
│   ├── ✅ book.html            # Appointment booking
│   ├── ✅ appointments.html    # User appointments view
│   ├── ✅ therapists.html      # Therapists directory
│   ├── ✅ admin.html           # Admin dashboard (NEW)
│   ├── ✅ styles.css           # Global styles
│   └── ✅ app.js               # Shared JavaScript utilities
├── ✅ server.js                # Main Express server
├── ✅ package.json             # Dependencies & scripts
├── ✅ .env                     # Environment configuration
├── ✅ .gitignore               # Git ignore rules
└── ✅ README.md                # Documentation
🔌 API Endpoints
Authentication
POST /api/auth/register - Register new user
POST /api/auth/login - Login user
POST /api/auth/logout - Logout user

### Appointments (User)
- `GET /api/appointments/therapists` - Get all therapists
- `POST /api/appointments` - Create appointment (auth required)
- `GET /api/appointments/my-appointments` - Get user appointments (auth required)
- `PATCH /api/appointments/:id/cancel` - Cancel appointment (auth required, 24hr rule)

### Admin Panel (Admin Only)
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/appointments` - All appointments
- `GET /api/admin/users` - All users
- `GET /api/admin/therapists` - All therapists (admin view)
- `PATCH /api/admin/appointments/:id/status` - Update appointment status
- `DELETE /api/admin/appointments/:id` - Delete appointment
- `POST /api/admin/therapists` - Add new therapist
- `PUT /api/admin/therapists/:id` - Update therapist
- `DELETE /api/admin/therapists/:id` - Delete therapist
- `PATCH /api/admin/users/:id/role` - Change user role
- `DELETE /api/admin/users/:id` - Delete user

## 🎯 Key Business Rules

1. **Appointment Booking**: 
   - Users can only book appointments for future dates and times
   - Cannot book appointments in the past
   
2. **Cancellation Policy**: 
   - Appointments can only be cancelled 24+ hours in advance
   - Prevents last-minute cancellations

3. **Authentication**: 
   - Booking and appointment management require login
   - Admin panel requires admin role

4. **Password Security**: 
   - Minimum 6 characters
   - Hashed with bcrypt (10 rounds)

5. **Role-Based Access**:
   - **User**: Can book and manage own appointments
   - **Admin**: Full access to all features and data
   - **Therapist**: (Future feature - manage own schedule)

## 👨‍💼 Admin Panel Features

### Dashboard Overview
- **Statistics Cards**: Real-time counts of users, therapists, appointments
- **Status Breakdown**: Pending, confirmed, and cancelled appointments
- **Multi-tab Interface**: Easy navigation between sections

### Appointments Management
- View all appointments across the platform
- Confirm pending appointments
- Cancel appointments
- Delete appointments permanently
- See patient and therapist details

### User Management
- View all registered users
- Change user roles (user/admin)
- Delete user accounts
- See registration dates and contact info

### Therapist Management
- Add new therapists with full details
- Edit existing therapist information
- Delete therapists (if no active appointments)
- Manage availability schedules

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role ENUM('user', 'therapist', 'admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
Therapists Table
CopyCREATE TABLE therapists (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  specialty VARCHAR(255),
  bio TEXT,
  available_days VARCHAR(255),
  image_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
Appointments Table
CopyCREATE TABLE appointments (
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
);
🔐 Default Credentials
After installation, you'll need to create an admin account manually:

Register a normal account at /register.html
Update role in MySQL:
USE mental_health_db;
UPDATE users SET role = 'admin' WHERE email = 'youremail@example.com';
Login and access /admin.html

📱 Pages Overview
Page	URL	Description	Auth Required
Home	/ or /index.html	Landing page with info	No
Register	/register.html	User registration	No
Login	/login.html	User login	No
Therapists	/therapists.html	Browse therapists	No
Book Appointment	/book.html	Book a session	Yes
My Appointments	/appointments.html	View user appointments	Yes
Admin Dashboard	/admin.html	Admin control panel	Yes (Admin)



🚀 Usage Guide
For Regular Users
Register: Create an account at /register.html
Browse Therapists: View available therapists at /therapists.html
Book Appointment:
Login and go to /book.html
Fill in personal details
Select therapist and date/time
Add optional notes
Submit booking
Manage Appointments: View and cancel at /appointments.html
For Administrators
Access Admin Panel: Login and navigate to /admin.html
View Statistics: Dashboard shows real-time platform stats
Manage Appointments:
View all bookings
Confirm pending appointments
Cancel or delete appointments
Manage Users:
View all registered users
Promote users to admin
Delete user accounts
Manage Therapists:
Add new therapists with details
Edit existing therapist info
Remove therapists (if no active appointments)


🧪 Testing the Application
Test User Registration
CopyPOST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+254700000000"
}
Test Login
CopyPOST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
Test Booking Appointment (requires auth cookie)
CopyPOST http://localhost:3000/api/appointments
Content-Type: application/json

{
  "therapistId": 1,
  "therapistName": "Dr. Amina K.",
  "patientName": "John Doe",
  "phone": "+254700000000",
  "appointmentDate": "2025-11-15T14:00",
  "notes": "First session"
}
🛡️ Security Features
✅ Password Hashing: bcrypt with 10 salt rounds
✅ Session Management: Secure HTTP-only cookies
✅ SQL Injection Protection: Parameterized queries
✅ CORS Configuration: Controlled cross-origin requests
✅ Role-Based Access Control: Admin endpoints protected
✅ Input Validation: Client and server-side validation


🐛 Troubleshooting
Database Connection Issues
Copy# Check MySQL is running
sudo systemctl status mysql