const Attendance = require('../models/Attendance');
const User = require('../models/User');
const { stringify } = require('csv-stringify/sync');

const formatDate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

exports.checkIn = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: 'Not authenticated' });
    const today = formatDate(new Date());
    let record = await Attendance.findOne({ userId: user._id, date: today });
    const now = new Date();
    // append an "in" event every time -- allow multiple check-ins
    if (!record) {
      record = new Attendance({ userId: user._id, date: today, events: [{ type: 'in', time: now }] });
    } else {
      record.events = record.events || [];
      record.events.push({ type: 'in', time: now });
    }
    // compute summary fields from events
    computeSummaryFromEvents(record);
    await record.save();
    res.json({ message: 'Checked in', record });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.checkOut = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: 'Not authenticated' });
    const today = formatDate(new Date());
    const record = await Attendance.findOne({ userId: user._id, date: today });
    if (!record) return res.status(409).json({ message: 'No check-in record' });
    const now = new Date();
    record.events = record.events || [];
    record.events.push({ type: 'out', time: now });
    // compute summary fields from events
    computeSummaryFromEvents(record);
    await record.save();
    res.json({ message: 'Checked out', record });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Helper: compute checkInTime, checkOutTime, totalHours, status from events array
function computeSummaryFromEvents(record) {
  const events = (record.events || []).slice().sort((a, b) => new Date(a.time) - new Date(b.time));
  let firstIn = null;
  let lastOut = null;
  let totalMs = 0;
  let currentIn = null;
  for (const ev of events) {
    if (ev.type === 'in') {
      if (!firstIn) firstIn = ev.time;
      currentIn = new Date(ev.time);
    } else if (ev.type === 'out') {
      lastOut = ev.time;
      if (currentIn) {
        const outTime = new Date(ev.time);
        totalMs += Math.max(0, outTime - currentIn);
        currentIn = null;
      }
    }
  }
  record.checkInTime = firstIn ? new Date(firstIn) : undefined;
  record.checkOutTime = lastOut ? new Date(lastOut) : undefined;
  const hours = Math.round((totalMs / 36e5) * 100) / 100;
  record.totalHours = hours;
  // status: half-day if total <4, late if firstIn after 9:30, else present
  if (!firstIn) record.status = 'absent';
  else if (hours < 4) record.status = 'half-day';
  else {
    const fi = new Date(firstIn);
    if (fi.getHours() > 9 || (fi.getHours() === 9 && fi.getMinutes() > 30)) record.status = 'late';
    else record.status = 'present';
  }
}

exports.myHistory = async (req, res) => {
  try {
    const user = req.user;
    const { page = 1, limit = 50 } = req.query;
    const q = { userId: user._id };
    const total = await Attendance.countDocuments(q);
    let records = await Attendance.find(q).sort({ date: -1 }).skip((page - 1) * limit).limit(Number(limit));
    records = records.map(r => { if ((!r.events || r.events.length === 0) && (r.checkInTime || r.checkOutTime)) { r.events = []; if (r.checkInTime) r.events.push({ type: 'in', time: r.checkInTime }); if (r.checkOutTime) r.events.push({ type: 'out', time: r.checkOutTime }); computeSummaryFromEvents(r); } return r; });
    res.json({ total, page: Number(page), limit: Number(limit), records });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.mySummary = async (req, res) => {
  try {
    const user = req.user;
    const { month, year } = req.query; // month 1-12
    const d = new Date();
    const m = month ? Number(month) : d.getMonth() + 1;
    const y = year ? Number(year) : d.getFullYear();
    const start = `${y}-${String(m).padStart(2, '0')}-01`;
    const endDate = new Date(y, m, 0).getDate();
    const end = `${y}-${String(m).padStart(2, '0')}-${String(endDate).padStart(2, '0')}`;
    const records = await Attendance.find({ userId: user._id, date: { $gte: start, $lte: end } });
    const totalDays = records.length;
    const totalHours = records.reduce((s, r) => s + (r.totalHours || 0), 0);
    const avgHours = totalDays ? Math.round((totalHours / totalDays) * 100) / 100 : 0;
    res.json({ month: m, year: y, totalDays, totalHours, avgHours, records });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.myToday = async (req, res) => {
  try {
    const user = req.user;
    const today = formatDate(new Date());
    const record = await Attendance.findOne({ userId: user._id, date: today });
    if (record && (!record.events || record.events.length === 0) && (record.checkInTime || record.checkOutTime)) {
      record.events = [];
      if (record.checkInTime) record.events.push({ type: 'in', time: record.checkInTime });
      if (record.checkOutTime) record.events.push({ type: 'out', time: record.checkOutTime });
      computeSummaryFromEvents(record);
      await record.save();
    }
    res.json({ record });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Manager endpoints
exports.all = async (req, res) => {
  try {
    const { department, startDate, endDate, employeeId, status, page = 1, limit = 100 } = req.query;
    const q = {};
    if (department) {
      const users = await User.find({ department }).select('_id');
      q.userId = { $in: users.map(u => u._id) };
    }
    if (employeeId) {
      const user = await User.findOne({ employeeId });
      if (user) q.userId = user._id;
      else return res.json({ total: 0, records: [] });
    }
    if (status) q.status = status;
    if (startDate || endDate) q.date = {};
    if (startDate) q.date.$gte = startDate;
    if (endDate) q.date.$lte = endDate;
    const total = await Attendance.countDocuments(q);
    const records = await Attendance.find(q).sort({ date: -1 }).skip((page - 1) * limit).limit(Number(limit)).populate('userId', 'name email employeeId department');
    const out = records.map(r => { if ((!r.events || r.events.length === 0) && (r.checkInTime || r.checkOutTime)) { r.events = []; if (r.checkInTime) r.events.push({ type: 'in', time: r.checkInTime }); if (r.checkOutTime) r.events.push({ type: 'out', time: r.checkOutTime }); computeSummaryFromEvents(r); } return r; });
    res.json({ total, page: Number(page), limit: Number(limit), records: out });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.employee = async (req, res) => {
  try {
    const id = req.params.id;
    // id may be Mongo ObjectId or employeeId
    const User = require('../models/User');
    let user = null;
    try {
      user = await User.findById(id);
    } catch (e) {
      // ignore
    }
    if (!user) {
      user = await User.findOne({ employeeId: id });
    }
    if (!user) return res.status(404).json({ message: 'User not found' });
    const records = await Attendance.find({ userId: user._id }).sort({ date: -1 });
    const out = records.map(r => { if ((!r.events || r.events.length === 0) && (r.checkInTime || r.checkOutTime)) { r.events = []; if (r.checkInTime) r.events.push({ type: 'in', time: r.checkInTime }); if (r.checkOutTime) r.events.push({ type: 'out', time: r.checkOutTime }); computeSummaryFromEvents(r); } return r; });
    res.json({ records: out });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.summary = async (req, res) => {
  try {
    const { startDate, endDate, department } = req.query;
    const match = {};
    if (startDate || endDate) match.date = {};
    if (startDate) match.date.$gte = startDate;
    if (endDate) match.date.$lte = endDate;
    if (department) {
      const users = await User.find({ department }).select('_id');
      match.userId = { $in: users.map(u => u._id) };
    }
    const records = await Attendance.find(match);
    const totalPresent = records.filter(r => r.status === 'present' || r.status === 'late').length;
    const totalAbsent = records.filter(r => r.status === 'absent').length;
    const avgHours = records.length ? Math.round((records.reduce((s, r) => s + (r.totalHours || 0), 0) / records.length) * 100) / 100 : 0;
    res.json({ total: records.length, totalPresent, totalAbsent, avgHours });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.exportCSV = async (req, res) => {
  try {
    const { department, startDate, endDate } = req.query;
    const q = {};
    if (department) {
      const users = await User.find({ department }).select('_id');
      q.userId = { $in: users.map(u => u._id) };
    }
    if (startDate || endDate) q.date = {};
    if (startDate) q.date.$gte = startDate;
    if (endDate) q.date.$lte = endDate;
    const records = await Attendance.find(q).populate('userId', 'name email employeeId department');
    const rows = records.map(r => {
      if ((!r.events || r.events.length === 0) && (r.checkInTime || r.checkOutTime)) { r.events = []; if (r.checkInTime) r.events.push({ type: 'in', time: r.checkInTime }); if (r.checkOutTime) r.events.push({ type: 'out', time: r.checkOutTime }); computeSummaryFromEvents(r); }
      return {
        date: r.date,
        employeeId: r.userId.employeeId,
        name: r.userId.name,
        department: r.userId.department,
        checkIn: r.checkInTime ? new Date(r.checkInTime).toISOString() : '',
        checkOut: r.checkOutTime ? new Date(r.checkOutTime).toISOString() : '',
        status: r.status,
        totalHours: r.totalHours || 0
      };
    });
    const csv = stringify(rows, { header: true });
    res.setHeader('Content-disposition', 'attachment; filename=attendance_export.csv');
    res.set('Content-Type', 'text/csv');
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.todayStatus = async (req, res) => {
  try {
    const today = formatDate(new Date());
    const allUsers = await User.find().select('_id name employeeId department');
    const records = await Attendance.find({ date: today }).populate('userId', 'name employeeId department');
    const presentIds = new Set(records.map(r => String(r.userId._id)));
    const data = allUsers.map(u => {
      const rec = records.find(r => String(r.userId._id) === String(u._id));
      if (rec) {
        if ((!rec.events || rec.events.length === 0) && (rec.checkInTime || rec.checkOutTime)) { rec.events = []; if (rec.checkInTime) rec.events.push({ type: 'in', time: rec.checkInTime }); if (rec.checkOutTime) rec.events.push({ type: 'out', time: rec.checkOutTime }); computeSummaryFromEvents(rec); }
        return { employeeId: u.employeeId, name: u.name, department: u.department, status: rec.status, checkIn: rec.checkInTime, checkOut: rec.checkOutTime };
      }
      return { employeeId: u.employeeId, name: u.name, department: u.department, status: 'absent', checkIn: null, checkOut: null };
    });
    res.json({ date: today, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
