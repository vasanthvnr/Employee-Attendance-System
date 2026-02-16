require('dotenv').config();
const connectDB = require('./config/db');
const Attendance = require('./models/Attendance');

(async function(){
  await connectDB();
  try{
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const res = await Attendance.deleteMany({ date: today });
    console.log('Deleted attendance records for', today, res.deletedCount);
    process.exit(0);
  }catch(err){
    console.error(err);
    process.exit(1);
  }
})();
