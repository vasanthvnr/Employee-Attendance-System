const express = require('express');
const router = express.Router();
const attendance = require('../controllers/attendanceController');
const { auth, permit } = require('../middleware/auth');

// Employee
router.post('/checkin', auth, permit('employee', 'manager'), attendance.checkIn);
router.post('/checkout', auth, permit('employee', 'manager'), attendance.checkOut);
router.get('/my-history', auth, permit('employee', 'manager'), attendance.myHistory);
router.get('/my-summary', auth, permit('employee', 'manager'), attendance.mySummary);
router.get('/today', auth, permit('employee', 'manager'), attendance.myToday);

// Manager
router.get('/all', auth, permit('manager'), attendance.all);
router.get('/employee/:id', auth, permit('manager'), attendance.employee);
router.get('/summary', auth, permit('manager'), attendance.summary);
router.get('/export', auth, permit('manager'), attendance.exportCSV);
router.get('/today-status', auth, permit('manager'), attendance.todayStatus);

module.exports = router;
