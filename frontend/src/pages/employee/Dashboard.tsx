import { useAuthStore_vasanth, useAttendanceStore_vasanth } from "@/stores/attendanceStore";
import { getMonthlyStats_vasanth, getWeeklyChartData_vasanth } from "@/data/mockData";
import { StatsCard_vasanth } from "@/components/StatsCard";
import { AppLayout_vasanth } from "@/components/AppLayout";
import { Clock, CheckCircle, XCircle, AlertTriangle, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { format } from "date-fns";

const PIE_COLORS = [
  "hsl(152, 60%, 45%)",
  "hsl(0, 72%, 55%)",
  "hsl(45, 90%, 55%)",
  "hsl(28, 85%, 55%)",
];

export default function EmployeeDashboard_vasanth() {
  const { currentUser_vasanth } = useAuthStore_vasanth();
  const { todayStatus_vasanth } = useAttendanceStore_vasanth();
  const stats = getMonthlyStats_vasanth(currentUser_vasanth?.id || "emp-001", new Date());
  const weeklyData = getWeeklyChartData_vasanth();

  const pieData = [
    { name: "Present", value: stats.present },
    { name: "Absent", value: stats.absent },
    { name: "Late", value: stats.late },
    { name: "Half-Day", value: stats.halfday },
  ].filter(d => d.value > 0);

  return (
    <AppLayout_vasanth>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
          <p className="text-muted-foreground text-sm">{format(new Date(), "EEEE, MMMM d, yyyy")}</p>
        </div>

        {/* Today Status Banner */}
        <div className="glass-card rounded-xl p-5 border-primary/20">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm text-muted-foreground">Today's Status</p>
              <p className="text-lg font-semibold text-foreground">
                {todayStatus_vasanth.checkedIn
                  ? todayStatus_vasanth.checkOutTime
                    ? `Checked out at ${todayStatus_vasanth.checkOutTime}`
                    : `Checked in at ${todayStatus_vasanth.checkInTime}`
                  : "Not checked in yet"}
              </p>
            </div>
            <div className={`px-4 py-2 rounded-full text-sm font-medium ${
              todayStatus_vasanth.checkedIn
                ? todayStatus_vasanth.checkOutTime
                  ? "bg-status-present/10 status-present-text"
                  : "bg-status-late/10 status-late-text animate-pulse-soft"
                : "bg-muted text-muted-foreground"
            }`}>
              {todayStatus_vasanth.checkedIn
                ? todayStatus_vasanth.checkOutTime ? "Completed" : "Working"
                : "Pending"}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard_vasanth title="Present" value={stats.present} subtitle={`${format(new Date(), "MMMM")}`} icon={<CheckCircle className="h-5 w-5" />} variant="present" trend={{ value: 5, positive: true }} />
          <StatsCard_vasanth title="Absent" value={stats.absent} subtitle={`${format(new Date(), "MMMM")}`} icon={<XCircle className="h-5 w-5" />} variant="absent" />
          <StatsCard_vasanth title="Late" value={stats.late} subtitle={`${format(new Date(), "MMMM")}`} icon={<AlertTriangle className="h-5 w-5" />} variant="late" />
          <StatsCard_vasanth title="Avg Hours" value={stats.avgHours} subtitle="Per day" icon={<TrendingUp className="h-5 w-5" />} />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 glass-card rounded-xl p-5">
            <h3 className="text-base font-semibold text-foreground mb-4">Weekly Attendance</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
                <XAxis dataKey="day" stroke="hsl(215, 15%, 55%)" fontSize={12} />
                <YAxis stroke="hsl(215, 15%, 55%)" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: "hsl(220, 18%, 13%)", border: "1px solid hsl(220, 14%, 18%)", borderRadius: "8px", color: "hsl(210, 20%, 95%)" }} />
                <Bar dataKey="present" fill="hsl(152, 60%, 45%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="late" fill="hsl(45, 90%, 55%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absent" fill="hsl(0, 72%, 55%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="glass-card rounded-xl p-5">
            <h3 className="text-base font-semibold text-foreground mb-4">Monthly Summary</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "hsl(220, 18%, 13%)", border: "1px solid hsl(220, 14%, 18%)", borderRadius: "8px", color: "hsl(210, 20%, 95%)" }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-2">
              {pieData.map((entry, i) => (
                <div key={entry.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                    <span className="text-muted-foreground">{entry.name}</span>
                  </div>
                  <span className="font-medium text-foreground">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout_vasanth>
  );
}
