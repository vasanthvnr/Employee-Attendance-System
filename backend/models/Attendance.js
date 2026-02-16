const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  // Support multiple in/out events per day
  events: [{ type: { type: String, enum: ['in', 'out'] }, time: Date }],
  // Legacy single-value helpers (kept for compatibility)
  checkInTime: { type: Date },
  checkOutTime: { type: Date },
  status: { type: String, enum: ['present', 'absent', 'late', 'half-day'], default: 'present' },
  totalHours: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

AttendanceSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
