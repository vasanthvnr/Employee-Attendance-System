import { format, subDays, addDays, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";

export type AttendanceStatus_vasanth = "present" | "absent" | "late" | "halfday";
export type UserRole_vasanth = "employee" | "manager";

export interface Employee_vasanth {
  id: string;
  name: string;
  email: string;
  department: string;
  position: string;
  avatar: string;
  role: UserRole_vasanth;
  joinDate: string;
  phone: string;
}

export interface AttendanceRecord_vasanth {
  id: string;
  employeeId: string;
  date: string;
  status: AttendanceStatus_vasanth;
  checkIn: string | null;
  checkOut: string | null;
  hoursWorked: number;
  notes: string;
}

export interface DailySummary_vasanth {
  date: string;
  present: number;
  absent: number;
  late: number;
  halfday: number;
  total: number;
}

const EMPLOYEES_DATA_VASANTH: Employee_vasanth[] = [
  { id: "emp-001", name: "Vasanth Kumar", email: "vasanth@company.com", department: "Engineering", position: "Software Engineer", avatar: "VK", role: "employee", joinDate: "2023-01-15", phone: "+1 555-0101" },
  { id: "emp-002", name: "Priya Sharma", email: "priya@company.com", department: "Engineering", position: "Frontend Developer", avatar: "PS", role: "employee", joinDate: "2023-03-20", phone: "+1 555-0102" },
  { id: "emp-003", name: "Rahul Verma", email: "rahul@company.com", department: "Design", position: "UI/UX Designer", avatar: "RV", role: "employee", joinDate: "2022-11-10", phone: "+1 555-0103" },
  { id: "emp-004", name: "Anita Desai", email: "anita@company.com", department: "Marketing", position: "Marketing Lead", avatar: "AD", role: "employee", joinDate: "2023-06-01", phone: "+1 555-0104" },
  { id: "emp-005", name: "Karthik Rajan", email: "karthik@company.com", department: "Engineering", position: "Backend Developer", avatar: "KR", role: "employee", joinDate: "2023-02-14", phone: "+1 555-0105" },
  { id: "emp-006", name: "Meera Nair", email: "meera@company.com", department: "HR", position: "HR Specialist", avatar: "MN", role: "employee", joinDate: "2022-09-05", phone: "+1 555-0106" },
  { id: "emp-007", name: "Arjun Patel", email: "arjun@company.com", department: "Engineering", position: "DevOps Engineer", avatar: "AP", role: "employee", joinDate: "2023-04-18", phone: "+1 555-0107" },
  { id: "emp-008", name: "Divya Menon", email: "divya@company.com", department: "Design", position: "Graphic Designer", avatar: "DM", role: "employee", joinDate: "2023-07-22", phone: "+1 555-0108" },
  { id: "mgr-001", name: "Suresh Manager", email: "suresh@company.com", department: "Engineering", position: "Engineering Manager", avatar: "SM", role: "manager", joinDate: "2021-05-10", phone: "+1 555-0200" },
];

function generateAttendanceData_vasanth(): AttendanceRecord_vasanth[] {
  const records: AttendanceRecord_vasanth[] = [];
  const statuses: AttendanceStatus_vasanth[] = ["present", "absent", "late", "halfday"];
  const today = new Date();

  EMPLOYEES_DATA_VASANTH.filter(e => e.role === "employee").forEach(emp => {
    for (let i = 60; i >= 0; i--) {
      const date = subDays(today, i);
      const dayOfWeek = date.getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) continue;

      const rand = Math.random();
      let status: AttendanceStatus_vasanth;
      if (rand < 0.7) status = "present";
      else if (rand < 0.82) status = "late";
      else if (rand < 0.92) status = "halfday";
      else status = "absent";

      const checkIn = status === "absent" ? null :
        status === "late" ? `${9 + Math.floor(Math.random() * 2)}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}` :
        `09:${String(Math.floor(Math.random() * 15)).padStart(2, "0")}`;

      const checkOut = status === "absent" ? null :
        status === "halfday" ? `13:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}` :
        `${17 + Math.floor(Math.random() * 2)}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`;

      const hoursWorked = status === "absent" ? 0 :
        status === "halfday" ? 4 + Math.random() * 1 :
        status === "late" ? 6 + Math.random() * 2 :
        7.5 + Math.random() * 1.5;

      records.push({
        id: `att-${emp.id}-${format(date, "yyyy-MM-dd")}`,
        employeeId: emp.id,
        date: format(date, "yyyy-MM-dd"),
        status,
        checkIn,
        checkOut,
        hoursWorked: Math.round(hoursWorked * 10) / 10,
        notes: status === "late" ? "Traffic delay" : status === "halfday" ? "Doctor appointment" : "",
      });
    }
  });

  return records;
}

export const MOCK_EMPLOYEES_VASANTH = EMPLOYEES_DATA_VASANTH;
export const MOCK_ATTENDANCE_VASANTH = generateAttendanceData_vasanth();

export function getWeeklyChartData_vasanth() {
  const today = new Date();
  const data = [];
  for (let i = 6; i >= 0; i--) {
    const date = subDays(today, i);
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;
    const dateStr = format(date, "yyyy-MM-dd");
    const dayRecords = MOCK_ATTENDANCE_VASANTH.filter(r => r.date === dateStr);
    data.push({
      day: format(date, "EEE"),
      present: dayRecords.filter(r => r.status === "present").length,
      absent: dayRecords.filter(r => r.status === "absent").length,
      late: dayRecords.filter(r => r.status === "late").length,
      halfday: dayRecords.filter(r => r.status === "halfday").length,
    });
  }
  return data;
}

export function getMonthlyStats_vasanth(employeeId: string, month: Date) {
  const start = startOfMonth(month);
  const end = endOfMonth(month);
  const records = MOCK_ATTENDANCE_VASANTH.filter(r =>
    r.employeeId === employeeId &&
    r.date >= format(start, "yyyy-MM-dd") &&
    r.date <= format(end, "yyyy-MM-dd")
  );
  return {
    present: records.filter(r => r.status === "present").length,
    absent: records.filter(r => r.status === "absent").length,
    late: records.filter(r => r.status === "late").length,
    halfday: records.filter(r => r.status === "halfday").length,
    totalDays: records.length,
    avgHours: records.length > 0 ? Math.round((records.reduce((s, r) => s + r.hoursWorked, 0) / records.length) * 10) / 10 : 0,
  };
}
