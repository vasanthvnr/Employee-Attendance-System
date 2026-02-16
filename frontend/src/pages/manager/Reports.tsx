import { useState, useMemo } from "react";
import { AppLayout_vasanth } from "@/components/AppLayout";
import { useAttendanceStore_vasanth } from "@/stores/attendanceStore";
import { MOCK_EMPLOYEES_VASANTH } from "@/data/mockData";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Download, FileBarChart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format, subDays } from "date-fns";

const statusBadge: Record<string, string> = {
  present: "bg-status-present/10 status-present-text",
  absent: "bg-status-absent/10 status-absent-text",
  late: "bg-status-late/10 status-late-text",
  halfday: "bg-status-halfday/10 status-halfday-text",
};

export default function ReportsPage_vasanth() {
  const { records_vasanth } = useAttendanceStore_vasanth();
  const { toast } = useToast();
  const [dateFrom_vasanth, setDateFrom_vasanth] = useState(format(subDays(new Date(), 30), "yyyy-MM-dd"));
  const [dateTo_vasanth, setDateTo_vasanth] = useState(format(new Date(), "yyyy-MM-dd"));
  const [employeeFilter_vasanth, setEmployeeFilter_vasanth] = useState("all");
  const employees = MOCK_EMPLOYEES_VASANTH.filter(e => e.role === "employee");

  const reportData_vasanth = useMemo(() => {
    let data = records_vasanth.filter(r => r.date >= dateFrom_vasanth && r.date <= dateTo_vasanth);
    if (employeeFilter_vasanth !== "all") data = data.filter(r => r.employeeId === employeeFilter_vasanth);
    return data.sort((a, b) => b.date.localeCompare(a.date));
  }, [records_vasanth, dateFrom_vasanth, dateTo_vasanth, employeeFilter_vasanth]);

  const summary = {
    total: reportData_vasanth.length,
    present: reportData_vasanth.filter(r => r.status === "present").length,
    absent: reportData_vasanth.filter(r => r.status === "absent").length,
    late: reportData_vasanth.filter(r => r.status === "late").length,
    halfday: reportData_vasanth.filter(r => r.status === "halfday").length,
  };

  const exportCSV_vasanth = () => {
    const headers = ["Employee", "Date", "Status", "Check In", "Check Out", "Hours Worked", "Notes"];
    const rows = reportData_vasanth.map(r => {
      const emp = MOCK_EMPLOYEES_VASANTH.find(e => e.id === r.employeeId);
      return [emp?.name, r.date, r.status, r.checkIn || "", r.checkOut || "", r.hoursWorked, r.notes];
    });
    const csvContent = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance_report_${dateFrom_vasanth}_to_${dateTo_vasanth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported!", description: "CSV report downloaded successfully" });
  };

  return (
    <AppLayout_vasanth>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Reports</h2>
            <p className="text-muted-foreground text-sm">Generate and export attendance reports</p>
          </div>
          <Button onClick={exportCSV_vasanth} className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Download className="h-4 w-4 mr-2" /> Export CSV
          </Button>
        </div>

        {/* Filters */}
        <div className="glass-card rounded-xl p-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">From</Label>
              <Input type="date" className="bg-secondary border-border" value={dateFrom_vasanth} onChange={e => setDateFrom_vasanth(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">To</Label>
              <Input type="date" className="bg-secondary border-border" value={dateTo_vasanth} onChange={e => setDateTo_vasanth(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Employee</Label>
              <Select value={employeeFilter_vasanth} onValueChange={setEmployeeFilter_vasanth}>
                <SelectTrigger className="bg-secondary border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="all">All Employees</SelectItem>
                  {employees.map(e => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: "Total", value: summary.total, cls: "text-foreground" },
            { label: "Present", value: summary.present, cls: "status-present-text" },
            { label: "Absent", value: summary.absent, cls: "status-absent-text" },
            { label: "Late", value: summary.late, cls: "status-late-text" },
            { label: "Half-Day", value: summary.halfday, cls: "status-halfday-text" },
          ].map(s => (
            <div key={s.label} className="glass-card rounded-lg p-4 text-center">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className={cn("text-2xl font-bold", s.cls)}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border">
                  <TableHead className="text-muted-foreground">Employee</TableHead>
                  <TableHead className="text-muted-foreground">Date</TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                  <TableHead className="text-muted-foreground">Check In</TableHead>
                  <TableHead className="text-muted-foreground">Check Out</TableHead>
                  <TableHead className="text-muted-foreground">Hours</TableHead>
                  <TableHead className="text-muted-foreground">Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportData_vasanth.slice(0, 50).map(r => {
                  const emp = MOCK_EMPLOYEES_VASANTH.find(e => e.id === r.employeeId);
                  return (
                    <TableRow key={r.id} className="border-border">
                      <TableCell className="font-medium text-sm">{emp?.name}</TableCell>
                      <TableCell className="text-sm">{r.date}</TableCell>
                      <TableCell>
                        <span className={cn("px-2 py-1 rounded-full text-xs font-medium capitalize", statusBadge[r.status])}>{r.status}</span>
                      </TableCell>
                      <TableCell className="text-sm">{r.checkIn || "—"}</TableCell>
                      <TableCell className="text-sm">{r.checkOut || "—"}</TableCell>
                      <TableCell className="text-sm">{r.hoursWorked}h</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{r.notes || "—"}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          {reportData_vasanth.length === 0 && (
            <div className="p-12 text-center text-muted-foreground">
              <FileBarChart className="h-12 w-12 mx-auto mb-3 opacity-40" />
              <p>No records found for the selected filters</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout_vasanth>
  );
}
