const API_URL = import.meta.env.VITE_API_URL || 'https://employee-attendance-system-kkp1.onrender.com/api';

// Get token from localStorage
const getToken = () => localStorage.getItem('token');

// Generic fetch wrapper
const fetchAPI = async (endpoint: string, options: RequestInit = {}) => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API Error: ${response.status}`);
  }

  return response.json();
};

// Auth API
export const authAPI = {
  register: (data: { name: string; email: string; password: string; employeeId: string; department: string; role: string }) =>
    fetchAPI('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  
  login: (email: string, password: string) =>
    fetchAPI('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  
  getMe: () => fetchAPI('/auth/me'),
  users: () => fetchAPI('/auth/users'),
};

// Attendance API
export const attendanceAPI = {
  checkIn: () => fetchAPI('/attendance/checkin', { method: 'POST' }),
  
  checkOut: () => fetchAPI('/attendance/checkout', { method: 'POST' }),
  
  getMyHistory: (month?: number, year?: number) => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    return fetchAPI(`/attendance/my-history?${params.toString()}`);
  },
  
  getMySummary: (month?: number, year?: number) => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    return fetchAPI(`/attendance/my-summary?${params.toString()}`);
  },
  
  getTodayStatus: () => fetchAPI('/attendance/today'),
  getToday: () => fetchAPI('/attendance/today'),
  
  // Manager endpoints
  getAll: (page = 1, limit = 10, filters?: Record<string, unknown>) =>
    (() => {
      const params = new URLSearchParams();
      params.append('page', String(page));
      params.append('limit', String(limit));
      if (filters) Object.entries(filters).forEach(([k, v]) => { if (v != null) params.append(k, String(v)); });
      return fetchAPI(`/attendance/all?${params.toString()}`);
    })(),
  
  getEmployeeAttendance: (employeeId: string, month?: number, year?: number) => {
    const params = new URLSearchParams({ employeeId });
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    return fetchAPI(`/attendance/employee/${employeeId}?${params.toString()}`);
  },
  
  getSummary: (department?: string) => {
    const params = new URLSearchParams();
    if (department) params.append('department', department);
    return fetchAPI(`/attendance/summary?${params.toString()}`);
  },
  
  getTodayStatusAll: () => fetchAPI('/attendance/today-status'),
  
  exportCSV: (filters?: Record<string, unknown>) => {
    const params = new URLSearchParams(filters as Record<string, string>);
    return `${API_URL}/attendance/export?${params.toString()}`;
  },
};

// Dashboard API
export const dashboardAPI = {
  getEmployeeDashboard: (month?: number, year?: number) => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    return fetchAPI(`/dashboard/employee?${params.toString()}`);
  },
  
  getManagerDashboard: (department?: string) => {
    const params = new URLSearchParams();
    if (department) params.append('department', department);
    return fetchAPI(`/dashboard/manager?${params.toString()}`);
  },
};

export default fetchAPI;
