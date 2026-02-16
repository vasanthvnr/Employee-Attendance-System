import { create } from "zustand";
import { type Employee_vasanth, type AttendanceRecord_vasanth, type AttendanceStatus_vasanth } from "@/data/mockData";
import { authAPI, attendanceAPI } from "@/services/api";
import { format } from "date-fns";

interface AuthState_vasanth {
  currentUser_vasanth: Employee_vasanth | null;
  isAuthenticated_vasanth: boolean;
  login_vasanth: (email: string, password: string) => boolean;
  loginAsync?: (email: string, password: string) => Promise<boolean>;
  register_vasanth: (name: string, email: string, password: string) => boolean;
  registerAsync?: (name: string, email: string, password: string) => Promise<boolean>;
  logout_vasanth: () => void;
}

export const useAuthStore_vasanth = create<AuthState_vasanth>((set) => ({
  currentUser_vasanth: null,
  isAuthenticated_vasanth: false,
  login_vasanth: (email: string, _password: string) => {
    // Optimistic/demo login: return true immediately so UI flow is unchanged,
    // then call backend in background and update store when response arrives.
    const demoUser: Employee_vasanth = {
      id: "emp-demo",
      name: email.split("@")[0],
      email,
      department: "Engineering",
      position: "Software Engineer",
      avatar: email.substring(0, 2).toUpperCase(),
      role: email.includes("manager") ? "manager" : "employee",
      joinDate: "2024-01-01",
      phone: "+1 555-0000",
    };
    set({ currentUser_vasanth: demoUser, isAuthenticated_vasanth: true });

    // Background: call backend login and store token
    (async () => {
      try {
        const res = await authAPI.login(email, _password);
        if (res?.token) {
          localStorage.setItem('token', res.token);
          set({ currentUser_vasanth: { id: res.user.id, name: res.user.name, email: res.user.email, department: res.user.department, position: '', avatar: res.user.name.substring(0,2).toUpperCase(), role: res.user.role, joinDate: '', phone: '' }, isAuthenticated_vasanth: true });
        }
      } catch (err) {
        // ignore, keep demo user
        console.warn('Backend login failed', err);
      }
    })();

    return true;
  },
  // Strict async login (awaits backend) — UI must call this to use strict mode
  loginAsync: async (email: string, password: string) => {
    try {
      const res = await authAPI.login(email, password);
      if (res?.token) {
        localStorage.setItem('token', res.token);
        useAuthStore_vasanth.setState({ currentUser_vasanth: { id: res.user.id, name: res.user.name, email: res.user.email, department: res.user.department, position: '', avatar: res.user.name.substring(0,2).toUpperCase(), role: res.user.role, joinDate: '', phone: '' }, isAuthenticated_vasanth: true });
        // initialize attendance store for this user
        if (res.user.role === 'manager') {
          try {
            const ures = await authAPI.users();
            if (ures?.users) useAttendanceStore_vasanth.setState({ employees_vasanth: ures.users.map((u: any) => ({ id: u._id, name: u.name, email: u.email, department: u.department || '', position: '', avatar: (u.name || '').substring(0,2).toUpperCase(), role: u.role || 'employee', joinDate: u.createdAt ? u.createdAt.split('T')[0] : '', phone: '' })) });
          } catch (e) {
            console.warn('fetch users failed during loginAsync', e);
          }
          try {
            await useAttendanceStore_vasanth.getState().fetchAllRecords(1, 100);
          } catch (e) {
            // ignore
          }
        } else {
          await useAttendanceStore_vasanth.getState().fetchMyHistory();
          await useAttendanceStore_vasanth.getState().fetchTodayStatus();
        }
        return true;
      }
      return false;
    } catch (err) {
      console.warn('loginAsync failed', err);
      return false;
    }
  },
  register_vasanth: (name: string, email: string, _password: string) => {
    const newUser: Employee_vasanth = {
      id: `emp-${Date.now()}`,
      name,
      email,
      department: "Engineering",
      position: "Software Engineer",
      avatar: name.substring(0, 2).toUpperCase(),
      role: "employee",
      joinDate: format(new Date(), "yyyy-MM-dd"),
      phone: "",
    };
    set({ currentUser_vasanth: newUser, isAuthenticated_vasanth: true });

    (async () => {
      try {
        const res = await authAPI.register({ name, email, password: _password, employeeId: `EMP-${Date.now()}`, department: 'Engineering', role: 'employee' });
        if (res?.token) {
          localStorage.setItem('token', res.token);
          set({ currentUser_vasanth: { id: res.user.id, name: res.user.name, email: res.user.email, department: res.user.department, position: '', avatar: res.user.name.substring(0,2).toUpperCase(), role: res.user.role, joinDate: '', phone: '' }, isAuthenticated_vasanth: true });
        }
      } catch (err) {
        console.warn('Backend register failed', err);
      }
    })();

    return true;
  },
  // Strict async register
  registerAsync: async (name: string, email: string, password: string) => {
    try {
      const res = await authAPI.register({ name, email, password, employeeId: `EMP-${Date.now()}`, department: 'Engineering', role: 'employee' });
      if (res?.token) {
        localStorage.setItem('token', res.token);
        useAuthStore_vasanth.setState({ currentUser_vasanth: { id: res.user.id, name: res.user.name, email: res.user.email, department: res.user.department, position: '', avatar: res.user.name.substring(0,2).toUpperCase(), role: res.user.role, joinDate: '', phone: '' }, isAuthenticated_vasanth: true });
        if (res.user.role === 'manager') {
          try {
            const ures = await authAPI.users();
            if (ures?.users) useAttendanceStore_vasanth.setState({ employees_vasanth: ures.users.map((u: any) => ({ id: u._id, name: u.name, email: u.email, department: u.department || '', position: '', avatar: (u.name || '').substring(0,2).toUpperCase(), role: u.role || 'employee', joinDate: u.createdAt ? u.createdAt.split('T')[0] : '', phone: '' })) });
          } catch (e) {
            console.warn('fetch users failed during registerAsync', e);
          }
          try {
            await useAttendanceStore_vasanth.getState().fetchAllRecords(1, 100);
          } catch (e) {
            // ignore
          }
        } else {
          await useAttendanceStore_vasanth.getState().fetchMyHistory();
          await useAttendanceStore_vasanth.getState().fetchTodayStatus();
        }
        return true;
      }
      return false;
    } catch (err) {
      console.warn('registerAsync failed', err);
      return false;
    }
  },
  logout_vasanth: () => {
    localStorage.removeItem('token');
    set({ currentUser_vasanth: null, isAuthenticated_vasanth: false });
  },
}));

// Initialize attendance store from backend when token exists
(async () => {
  const token = localStorage.getItem('token');
  if (!token) return;
  try {
    // ensure auth store is populated
    const authState = useAuthStore_vasanth.getState();
    if (!authState.isAuthenticated_vasanth) {
      try {
        const res = await authAPI.getMe();
        if (res?.user) useAuthStore_vasanth.setState({ currentUser_vasanth: { id: (res.user as any)._id || (res.user as any).id || '', name: (res.user as any).name, email: (res.user as any).email, department: (res.user as any).department || '', position: '', avatar: ((res.user as any).name || '').substring(0,2).toUpperCase(), role: (res.user as any).role || 'employee', joinDate: '', phone: '' }, isAuthenticated_vasanth: true });
      } catch (e) {
        console.warn('auth getMe failed during init', e);
      }
    }

    const user = useAuthStore_vasanth.getState().currentUser_vasanth;
    if (!user) return;
    // If manager, load employee list and team records
    if (user.role === 'manager') {
      try {
        const ures = await authAPI.users();
        if (ures?.users) useAttendanceStore_vasanth.setState({ employees_vasanth: ures.users.map((u: any) => ({ id: u._id, name: u.name, email: u.email, department: u.department || '', position: '', avatar: (u.name || '').substring(0,2).toUpperCase(), role: u.role || 'employee', joinDate: u.createdAt ? u.createdAt.split('T')[0] : '', phone: '' })) });
      } catch (e) {
        console.warn('fetch users failed', e);
      }
      try {
        await useAttendanceStore_vasanth.getState().fetchAllRecords(1, 100);
      } catch (e) {
        // ignore
      }
    } else {
      // employee: load personal history and today
      try {
        await useAttendanceStore_vasanth.getState().fetchMyHistory();
        await useAttendanceStore_vasanth.getState().fetchTodayStatus();
      } catch (e) {
        // ignore
      }
    }
  } catch (err) {
    console.warn('Attendance store init failed', err);
  }
})();

// Attempt to restore session from token on load
(async () => {
  const token = localStorage.getItem('token');
  if (!token) return;
  try {
    const res = await authAPI.getMe();
    if (res?.user) {
      setTimeout(() => {
        useAuthStore_vasanth.setState({ currentUser_vasanth: { id: (res.user as any)._id || (res.user as any).id || '', name: (res.user as any).name, email: (res.user as any).email, department: (res.user as any).department || '', position: '', avatar: ((res.user as any).name || '').substring(0,2).toUpperCase(), role: (res.user as any).role || 'employee', joinDate: '', phone: '' }, isAuthenticated_vasanth: true });
      }, 0);
    }
  } catch (err) {
    console.warn('Session restore failed', err);
    localStorage.removeItem('token');
  }
})();

interface AttendanceState_vasanth {
  records_vasanth: AttendanceRecord_vasanth[];
  employees_vasanth: Employee_vasanth[];
  todayStatus_vasanth: { checkedIn: boolean; checkInTime: string | null; checkOutTime: string | null; hasOpenSession?: boolean };
  todayEvents_vasanth: Array<{ type: 'in' | 'out'; time: string }>;
  checkIn_vasanth: (employeeId: string) => void;
  checkOut_vasanth: (employeeId: string) => void;
  getEmployeeRecords_vasanth: (employeeId: string) => AttendanceRecord_vasanth[];
  getAllRecords_vasanth: () => AttendanceRecord_vasanth[];
  fetchMyHistory: (month?: number, year?: number) => Promise<any>;
  fetchMySummary: (month?: number, year?: number) => Promise<any>;
  fetchTodayStatus: () => Promise<any>;
  fetchAllRecords: (page?: number, limit?: number, filters?: Record<string, unknown>) => Promise<any>;
  fetchEmployeeRecords_vasanth: (employeeId: string) => Promise<any>;
}

export const useAttendanceStore_vasanth = create<AttendanceState_vasanth>((set, get) => ({
  records_vasanth: [],
  employees_vasanth: [],
  todayStatus_vasanth: { checkedIn: false, checkInTime: null, checkOutTime: null, hasOpenSession: false },
  todayEvents_vasanth: [],
  checkIn_vasanth: (employeeId: string) => {
    const now = new Date();
    const timeStr = format(now, "HH:mm");
    const dateStr = format(now, "yyyy-MM-dd");
    const hour = now.getHours();
    const status: AttendanceStatus_vasanth = hour >= 10 ? "late" : "present";
    const newRecord: AttendanceRecord_vasanth = {
      id: `att-${employeeId}-${dateStr}`,
      employeeId,
      date: dateStr,
      status,
      checkIn: timeStr,
      checkOut: null,
      hoursWorked: 0,
      notes: status === "late" ? "Checked in late" : "",
    };
    set(state => ({
      records_vasanth: [...state.records_vasanth, newRecord],
      todayStatus_vasanth: { checkedIn: true, checkInTime: timeStr, checkOutTime: null, hasOpenSession: true },
      todayEvents_vasanth: [...state.todayEvents_vasanth, { type: 'in', time: timeStr }],
    }));
    // Fire-and-forget: call backend checkin and refresh today's status
    (async () => {
      try {
        await attendanceAPI.checkIn();
        const todayRes = await attendanceAPI.getToday();
        if (todayRes?.record) {
          const r = todayRes.record;
          const events = r.events && Array.isArray(r.events) ? r.events.map((e: any) => ({ type: e.type, time: new Date(e.time).toISOString().substr(11,5) })) : [];
          set(state => ({
            records_vasanth: state.records_vasanth.map(rec => rec.id === `att-${employeeId}-${dateStr}` ? { ...rec, checkIn: r.checkInTime ? new Date(r.checkInTime).toISOString().substr(11,5) : rec.checkIn } : rec),
            todayStatus_vasanth: { checkedIn: !!r.checkInTime || events.some((e:any)=>e.type==='in'), checkInTime: events.find((e:any)=>e.type==='in')?.time || (r.checkInTime ? new Date(r.checkInTime).toISOString().substr(11,5) : null), checkOutTime: events.slice().reverse().find((e:any)=>e.type==='out')?.time || (r.checkOutTime ? new Date(r.checkOutTime).toISOString().substr(11,5) : null), hasOpenSession: events.filter((e:any)=>e.type==='in').length > events.filter((e:any)=>e.type==='out').length },
            todayEvents_vasanth: events,
          }));
        }
      } catch (err) {
        console.warn('Backend check-in failed', err);
      }
    })();
  },
  // Strict async check-in: await backend and update only after success
  checkInAsync: async (employeeId: string) => {
    try {
      const res = await attendanceAPI.checkIn();
      if (res?.record) {
        const r = res.record;
        const dateStr = format(new Date(), 'yyyy-MM-dd');
        const events = r.events && Array.isArray(r.events) ? r.events.map((e:any)=>({ type: e.type, time: new Date(e.time).toISOString().substr(11,5) })) : [];
        set(() => ({
          records_vasanth: get().records_vasanth.filter(rr => !(rr.employeeId === employeeId && rr.date === dateStr)).concat([{ id: `att-${employeeId}-${dateStr}`, employeeId, date: dateStr, status: r.status || 'present', checkIn: events.find((e:any)=>e.type==='in')?.time || (r.checkInTime ? new Date(r.checkInTime).toISOString().substr(11,5) : null), checkOut: events.slice().reverse().find((e:any)=>e.type==='out')?.time || (r.checkOutTime ? new Date(r.checkOutTime).toISOString().substr(11,5) : null), hoursWorked: r.totalHours || 0, notes: '' }]),
          todayStatus_vasanth: { checkedIn: events.some((e:any)=>e.type==='in') || !!r.checkInTime, checkInTime: events.find((e:any)=>e.type==='in')?.time || (r.checkInTime ? new Date(r.checkInTime).toISOString().substr(11,5) : null), checkOutTime: events.slice().reverse().find((e:any)=>e.type==='out')?.time || (r.checkOutTime ? new Date(r.checkOutTime).toISOString().substr(11,5) : null), hasOpenSession: events.filter((e:any)=>e.type==='in').length > events.filter((e:any)=>e.type==='out').length },
          todayEvents_vasanth: events,
        }));
        return { success: true, record: res.record };
      }
      return { success: false, message: 'No record returned from server' };
    } catch (err) {
      console.warn('checkInAsync failed', err);
      const message = err?.message || 'Check-in failed';
      return { success: false, error: err, message };
    }
  },
  checkOut_vasanth: (employeeId: string) => {
    const now = new Date();
    const timeStr = format(now, "HH:mm");
    const dateStr = format(now, "yyyy-MM-dd");
    set(state => ({
      records_vasanth: state.records_vasanth.map(r =>
        r.employeeId === employeeId && r.date === dateStr
          ? { ...r, checkOut: timeStr, hoursWorked: 8, status: (r.checkIn && parseInt(r.checkIn.split(":")[0]) >= 10 ? "late" : now.getHours() < 14 ? "halfday" : "present") as AttendanceStatus_vasanth }
          : r
      ),
      todayStatus_vasanth: { ...state.todayStatus_vasanth, checkOutTime: timeStr, hasOpenSession: false },
      todayEvents_vasanth: [...state.todayEvents_vasanth, { type: 'out', time: timeStr }],
    }));
    (async () => {
      try {
        await attendanceAPI.checkOut();
        const todayRes = await attendanceAPI.getToday();
        if (todayRes?.record) {
          const r = todayRes.record;
          set(state => ({
            records_vasanth: state.records_vasanth.map(rec => rec.employeeId === employeeId && rec.date === dateStr ? { ...rec, checkOut: r.checkOutTime ? new Date(r.checkOutTime).toISOString().substr(11,5) : rec.checkOut, hoursWorked: r.totalHours || rec.hoursWorked } : rec),
            todayStatus_vasanth: { checkedIn: !!r.checkInTime, checkInTime: r.checkInTime ? new Date(r.checkInTime).toISOString().substr(11,5) : null, checkOutTime: r.checkOutTime ? new Date(r.checkOutTime).toISOString().substr(11,5) : null }
          }));
        }
      } catch (err) {
        console.warn('Backend check-out failed', err);
      }
    })();
  },
  // Strict async check-out
  checkOutAsync: async (employeeId: string) => {
    try {
      const res = await attendanceAPI.checkOut();
      if (res?.record) {
          const r = res.record;
          const dateStr = format(new Date(), 'yyyy-MM-dd');
          const events = r.events && Array.isArray(r.events) ? r.events.map((e:any)=>({ type: e.type, time: new Date(e.time).toISOString().substr(11,5) })) : [];
          set(() => ({ records_vasanth: get().records_vasanth.map(rr => rr.employeeId === employeeId && rr.date === dateStr ? { ...rr, checkOut: events.slice().reverse().find((e:any)=>e.type==='out')?.time || (r.checkOutTime ? new Date(r.checkOutTime).toISOString().substr(11,5) : rr.checkOut), hoursWorked: r.totalHours || rr.hoursWorked } : rr), todayStatus_vasanth: { checkedIn: events.some((e:any)=>e.type==='in') || !!r.checkInTime, checkInTime: events.find((e:any)=>e.type==='in')?.time || (r.checkInTime ? new Date(r.checkInTime).toISOString().substr(11,5) : null), checkOutTime: events.slice().reverse().find((e:any)=>e.type==='out')?.time || (r.checkOutTime ? new Date(r.checkOutTime).toISOString().substr(11,5) : null), hasOpenSession: events.filter((e:any)=>e.type==='in').length > events.filter((e:any)=>e.type==='out').length }, todayEvents_vasanth: events }));
        return { success: true, record: res.record };
      }
      return { success: false, message: 'No record returned from server' };
    } catch (err) {
      console.warn('checkOutAsync failed', err);
      const message = err?.message || 'Check-out failed';
      return { success: false, error: err, message };
    }
  },
  getEmployeeRecords_vasanth: (employeeId: string) => {
    return get().records_vasanth.filter(r => r.employeeId === employeeId);
  },
  getAllRecords_vasanth: () => {
    return get().records_vasanth;
  },
  fetchMyHistory: async (month?: number, year?: number) => {
    try {
      const res = await attendanceAPI.getMyHistory(month, year);
      if (res?.records) {
        set({ records_vasanth: res.records.map((r: any) => ({ id: `att-${r.userId?._id || ''}-${r.date}`, employeeId: r.userId?.employeeId || '', date: r.date, status: r.status || (r.checkInTime ? 'present' : 'absent'), checkIn: r.checkInTime ? new Date(r.checkInTime).toISOString().substr(11,5) : null, checkOut: r.checkOutTime ? new Date(r.checkOutTime).toISOString().substr(11,5) : null, hoursWorked: r.totalHours || 0, notes: '' })) });
      }
      return res;
    } catch (err) {
      console.warn('fetchMyHistory failed', err);
      return null;
    }
  },
  fetchMySummary: async (month?: number, year?: number) => {
    try {
      const res = await attendanceAPI.getMySummary(month, year);
      return res;
    } catch (err) {
      console.warn('fetchMySummary failed', err);
      return null;
    }
  },
  fetchTodayStatus: async () => {
    try {
      const res = await attendanceAPI.getToday();
      if (res?.record) {
        const rec = res.record;
        // derive events if provided, otherwise fallback to legacy fields
        const events = rec.events || [];
        let inCount = 0, outCount = 0;
        if (events && events.length) {
          events.forEach((ev: any) => { if (ev.type === 'in') inCount++; else if (ev.type === 'out') outCount++; });
        } else {
          if (rec.checkInTime) inCount = 1;
          if (rec.checkOutTime) outCount = 1;
        }
        const firstIn = (events && events.find((e: any) => e.type === 'in')) || (rec.checkInTime ? { time: rec.checkInTime } : null);
        const lastOut = (events && [...events].reverse().find((e: any) => e.type === 'out')) || (rec.checkOutTime ? { time: rec.checkOutTime } : null);
        const formattedEvents = (events && events.length) ? events.map((ev: any) => ({ type: ev.type, time: new Date(ev.time).toISOString().substr(11,5) })) : [];
        set({ todayStatus_vasanth: { checkedIn: inCount > 0, checkInTime: firstIn ? new Date(firstIn.time).toISOString().substr(11,5) : null, checkOutTime: lastOut ? new Date(lastOut.time).toISOString().substr(11,5) : null, hasOpenSession: inCount > outCount }, todayEvents_vasanth: formattedEvents });
      }
      return res;
    } catch (err) {
      console.warn('fetchTodayStatus failed', err);
      return null;
    }
  },
  fetchAllRecords: async (page = 1, limit = 100, filters?: Record<string, unknown>) => {
    try {
      const res = await attendanceAPI.getAll(page, limit, filters);
      if (res?.records) set({ records_vasanth: res.records.map((r: any) => ({ id: `att-${r.userId?._id || ''}-${r.date}`, employeeId: r.userId?.employeeId || '', date: r.date, status: r.status || (r.checkInTime ? 'present' : 'absent'), checkIn: r.checkInTime ? new Date(r.checkInTime).toISOString().substr(11,5) : null, checkOut: r.checkOutTime ? new Date(r.checkOutTime).toISOString().substr(11,5) : null, hoursWorked: r.totalHours || 0, notes: '' })) });
      return res;
    } catch (err) {
      console.warn('fetchAllRecords failed', err);
      return null;
    }
  },
  fetchEmployeeRecords_vasanth: async (employeeId: string) => {
    try {
      const res = await attendanceAPI.getEmployeeAttendance(employeeId);
      if (res?.records) set({ records_vasanth: res.records.map((r: any) => ({ id: `att-${r.userId?._id || ''}-${r.date}`, employeeId: r.userId?.employeeId || '', date: r.date, status: r.status || (r.checkInTime ? 'present' : 'absent'), checkIn: r.checkInTime ? new Date(r.checkInTime).toISOString().substr(11,5) : null, checkOut: r.checkOutTime ? new Date(r.checkOutTime).toISOString().substr(11,5) : null, hoursWorked: r.totalHours || 0, notes: '' })) });
      return res;
    } catch (err) {
      console.warn('fetchEmployeeRecords failed', err);
      return null;
    }
  },
}));
