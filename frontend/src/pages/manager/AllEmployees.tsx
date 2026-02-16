import { useState, useMemo } from "react";
import { AppLayout_vasanth } from "@/components/AppLayout";
import { useAttendanceStore_vasanth } from "@/stores/attendanceStore";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";

const statusBadge: Record<string, string> = {
  present: "bg-status-present/10 status-present-text",
  absent: "bg-status-absent/10 status-absent-text",
  late: "bg-status-late/10 status-late-text",
  halfday: "bg-status-halfday/10 status-halfday-text",
};

export default function AllEmployeesAttendance_vasanth() {
  const { records_vasanth, employees_vasanth } = useAttendanceStore_vasanth();
  const [searchQuery_vasanth, setSearchQuery_vasanth] = useState("");
  const [statusFilter_vasanth, setStatusFilter_vasanth] = useState("all");
  const [employeeFilter_vasanth, setEmployeeFilter_vasanth] = useState("all");

  const employees = useMemo(() => {
    // Build a list of employees from the store; if the store doesn't have
    // full user info, derive a fallback list from attendance records.
    const map = new Map<string, { id: string; name: string; avatar?: string; employeeId?: string }>();

    // Prefer explicit store list when available
    employees_vasanth.forEach((e: any) => {
      const key = e.employeeId || e.id;
      map.set(key, { id: e.id || key, name: e.name || key, avatar: e.avatar || (e.name || key).substring(0, 2).toUpperCase(), employeeId: key });
    });

    // Ensure any employeeIds referenced by records are present
    records_vasanth.forEach(r => {
      if (!map.has(r.employeeId)) {
        map.set(r.employeeId, { id: r.employeeId, name: r.employeeId, avatar: r.employeeId.substring(0, 2).toUpperCase(), employeeId: r.employeeId });
      }
    });

    return Array.from(map.values()).filter(e => e.id && e.name);
  }, [employees_vasanth, records_vasanth]);

  const filteredRecords_vasanth = useMemo(() => {
    let filtered = [...records_vasanth].sort((a, b) => b.date.localeCompare(a.date));

    if (employeeFilter_vasanth !== "all") {
      filtered = filtered.filter(r => r.employeeId === employeeFilter_vasanth);
    }
    if (statusFilter_vasanth !== "all") {
      filtered = filtered.filter(r => r.status === statusFilter_vasanth);
    }
    if (searchQuery_vasanth) {
      const q = searchQuery_vasanth.toLowerCase();
      filtered = filtered.filter(r => {
        const emp = employees.find(e => e.employeeId === r.employeeId || e.id === r.employeeId);
        return (emp?.name || '').toLowerCase().includes(q) || r.date.includes(q);
      });
    }
    return filtered.slice(0, 50);
  }, [records_vasanth, employeeFilter_vasanth, statusFilter_vasanth, searchQuery_vasanth]);

  return (
    <AppLayout_vasanth>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-foreground">All Employees Attendance</h2>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by name or date..." className="pl-10 bg-secondary border-border" value={searchQuery_vasanth} onChange={e => setSearchQuery_vasanth(e.target.value)} />
          </div>
          <Select value={employeeFilter_vasanth} onValueChange={setEmployeeFilter_vasanth}>
            <SelectTrigger className="w-full sm:w-48 bg-secondary border-border">
              <SelectValue placeholder="Employee" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              <SelectItem value="all">All Employees</SelectItem>
              {employees.map(e => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter_vasanth} onValueChange={setStatusFilter_vasanth}>
            <SelectTrigger className="w-full sm:w-40 bg-secondary border-border">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="present">Present</SelectItem>
              <SelectItem value="absent">Absent</SelectItem>
              <SelectItem value="late">Late</SelectItem>
              <SelectItem value="halfday">Half-Day</SelectItem>
            </SelectContent>
          </Select>
        </div>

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
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords_vasanth.map(r => {
                  const emp = employees.find(e => e.employeeId === r.employeeId || e.id === r.employeeId);
                  return (
                    <TableRow key={r.id} className="border-border">
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">{emp?.avatar}</div>
                          <span className="text-sm font-medium">{emp?.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{r.date}</TableCell>
                      <TableCell>
                        <span className={cn("px-2 py-1 rounded-full text-xs font-medium capitalize", statusBadge[r.status])}>{r.status}</span>
                      </TableCell>
                      <TableCell className="text-sm">{r.checkIn || "—"}</TableCell>
                      <TableCell className="text-sm">{r.checkOut || "—"}</TableCell>
                      <TableCell className="text-sm">{r.hoursWorked}h</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </AppLayout_vasanth>
  );
}
