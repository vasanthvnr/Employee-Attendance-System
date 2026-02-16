require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('../config/db');
const User = require('../models/User');
const Attendance = require('../models/Attendance');

async function seed() {
  await connectDB();
  try {
    await User.deleteMany({});
    await Attendance.deleteMany({});

    const pwd = await bcrypt.hash('password123', 10);

    const manager = await User.create({ name: 'Vasanth Manager', email: 'vasanth.manager@tap.com', password: pwd, role: 'manager', employeeId: 'MGR001', department: 'HR' });

    const employees = [
      { name: 'Bob Employee', email: 'bob@tap.com', employeeId: 'EMP001', department: 'HR' },
      { name: 'Carol Employee', email: 'carol@tap.com', employeeId: 'EMP002', department: 'Engineering' },
      { name: 'Dave Employee', email: 'dave@tap.com', employeeId: 'EMP003', department: 'Engineering' }
    ];

    for (const e of employees) {
      await User.create({ name: e.name, email: e.email, password: pwd, role: 'employee', employeeId: e.employeeId, department: e.department });
    }

    const allUsers = await User.find({ role: 'employee' });
    // Create attendance for last 7 days
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i, 9, 0, 0);
      const checkIn = new Date(day.getTime() + (Math.random() > 0.8 ? 60 * 60 * 1000 : 0)); // some late
      const checkOut = new Date(day.getTime() + 9 * 3600000 + (Math.random() * 3600000));
      const dateStr = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
      for (const u of allUsers) {
        const totalHours = Math.round(((checkOut - checkIn) / 36e5) * 100) / 100;
        const status = totalHours < 4 ? 'half-day' : (checkIn.getHours() > 9 ? 'late' : 'present');
        await Attendance.create({ userId: u._id, date: dateStr, checkInTime: checkIn, checkOutTime: checkOut, status, totalHours });
      }
    }

    console.log('Seed complete. Created manager and employees with attendance.');
    console.log('Use email/password: vasanth.manager@tap.com / password123 and bob@tap.com / password123');
    process.exit(0);
  } catch (err) {
    console.error('Seed error', err);
    process.exit(1);
  }
}

seed();
