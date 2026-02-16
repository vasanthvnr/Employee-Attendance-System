const Attendance = require('../models/Attendance');
const User = require('../models/User');

const formatDate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

exports.employee = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: 'Not authenticated' });
    const today = formatDate(new Date());
    const rec = await Attendance.findOne({ userId: user._id, date: today });
    const month = new Date().getMonth() + 1;
    const year = new Date().getFullYear();
    const start = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = new Date(year, month, 0).getDate();
    const end = `${year}-${String(month).padStart(2, '0')}-${String(endDate).padStart(2, '0')}`;
    const records = await Attendance.find({ userId: user._id, date: { $gte: start, $lte: end } });
    const totalHours = records.reduce((s, r) => s + (r.totalHours || 0), 0);
    res.json({ todayStatus: rec ? rec.status : 'absent', lastCheckIn: rec ? rec.checkInTime : null, monthHours: totalHours });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.manager = async (req, res) => {
  try {
    const { department } = req.query;
    const today = formatDate(new Date());
    const users = department ? await User.find({ department }) : await User.find();
    const userIds = users.map(u => u._id);
    const recs = await Attendance.find({ userId: { $in: userIds }, date: today }).populate('userId', 'name employeeId department');
    const present = recs.filter(r => r.status === 'present' || r.status === 'late').length;
    const late = recs.filter(r => r.status === 'late').length;
    const checkedOut = recs.filter(r => r.checkOutTime).length;
    const totalEmployees = users.length;
    res.json({ date: today, totalEmployees, present, late, checkedOut, absent: totalEmployees - present });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
