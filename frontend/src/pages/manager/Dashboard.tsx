import { AppLayout_vasanth } from "@/components/AppLayout";
import { useAttendanceStore_vasanth } from "@/stores/attendanceStore";
import { StatsCard_vasanth } from "@/components/StatsCard";
import { Users, CheckCircle, XCircle, AlertTriangle, Clock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { getWeeklyChartData_vasanth, MOCK_EMPLOYEES_VASANTH } from "@/data/mockData";
import { format } from "date-fns";

export default function ManagerDashboard_vasanth() {
  const { records_vasanth } = useAttendanceStore_vasanth();
  const weeklyData = getWeeklyChartData_vasanth();
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const todayRecords = records_vasanth.filter(r => r.date === todayStr);
  const employees = MOCK_EMPLOYEES_VASANTH.filter(e => e.role === "employee");

  const todayStats = {
    present: todayRecords.filter(r => r.status === "present").length,
    absent: employees.length - todayRecords.length,
    late: todayRecords.filter(r => r.status === "late").length,
    halfday: todayRecords.filter(r => r.status === "halfday").length,
  };

  const recentRecords = [...records_vasanth].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);

  return (
    <AppLayout_vasanth>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Manager Dashboard</h2>
          <p className="text-muted-foreground text-sm">{format(new Date(), "EEEE, MMMM d, yyyy")}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard_vasanth title="Total Employees" value={employees.length} icon={<Users className="h-5 w-5" />} />
          <StatsCard_vasanth title="Present Today" value={todayStats.present} icon={<CheckCircle className="h-5 w-5" />} variant="present" trend={{ value: 8, positive: true }} />
          <StatsCard_vasanth title="Absent Today" value={todayStats.absent} icon={<XCircle className="h-5 w-5" />} variant="absent" />
          <StatsCard_vasanth title="Late Today" value={todayStats.late} icon={<AlertTriangle className="h-5 w-5" />} variant="late" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="glass-card rounded-xl p-5">
            <h3 className="text-base font-semibold text-foreground mb-4">Weekly Trend</h3>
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
            <h3 className="text-base font-semibold text-foreground mb-4">Attendance Rate</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
                <XAxis dataKey="day" stroke="hsl(215, 15%, 55%)" fontSize={12} />
                <YAxis stroke="hsl(215, 15%, 55%)" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: "hsl(220, 18%, 13%)", border: "1px solid hsl(220, 14%, 18%)", borderRadius: "8px", color: "hsl(210, 20%, 95%)" }} />
                <Line type="monotone" dataKey="present" stroke="hsl(174, 72%, 46%)" strokeWidth={2} dot={{ fill: "hsl(174, 72%, 46%)" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-card rounded-xl p-5">
          <h3 className="text-base font-semibold text-foreground mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {recentRecords.map(r => {
              const emp = MOCK_EMPLOYEES_VASANTH.find(e => e.id === r.employeeId);
              return (
                <div key={r.id} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                    {emp?.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{emp?.name}</p>
                    <p className="text-xs text-muted-foreground">{r.date}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${
                    r.status === "present" ? "bg-status-present/10 status-present-text" :
                    r.status === "absent" ? "bg-status-absent/10 status-absent-text" :
                    r.status === "late" ? "bg-status-late/10 status-late-text" :
                    "bg-status-halfday/10 status-halfday-text"
                  }`}>
                    {r.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppLayout_vasanth>
  );
}
