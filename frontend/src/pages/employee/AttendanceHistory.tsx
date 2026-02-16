import { useState } from "react";
import { useAuthStore_vasanth, useAttendanceStore_vasanth } from "@/stores/attendanceStore";
import { AppLayout_vasanth } from "@/components/AppLayout";
import { AttendanceCalendar_vasanth } from "@/components/AttendanceCalendar";
import { cn } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { CalendarDays, List } from "lucide-react";

const statusBadge: Record<string, string> = {
  present: "bg-status-present/10 status-present-text",
  absent: "bg-status-absent/10 status-absent-text",
  late: "bg-status-late/10 status-late-text",
  halfday: "bg-status-halfday/10 status-halfday-text",
};

export default function AttendanceHistory_vasanth() {
  const { currentUser_vasanth } = useAuthStore_vasanth();
  const { getEmployeeRecords_vasanth } = useAttendanceStore_vasanth();
  const [view, setView] = useState<"calendar" | "table">("calendar");

  const records = getEmployeeRecords_vasanth(currentUser_vasanth?.id || "emp-001");
  const sortedRecords = [...records].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <AppLayout_vasanth>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Attendance History</h2>
            <p className="text-muted-foreground text-sm">Your attendance records</p>
          </div>
          <div className="flex gap-1 bg-secondary rounded-lg p-1">
            <Button variant={view === "calendar" ? "default" : "ghost"} size="sm" onClick={() => setView("calendar")}>
              <CalendarDays className="h-4 w-4 mr-1" /> Calendar
            </Button>
            <Button variant={view === "table" ? "default" : "ghost"} size="sm" onClick={() => setView("table")}>
              <List className="h-4 w-4 mr-1" /> Table
            </Button>
          </div>
        </div>

        {view === "calendar" ? (
          <AttendanceCalendar_vasanth records={records} />
        ) : (
          <div className="glass-card rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead className="text-muted-foreground">Date</TableHead>
                    <TableHead className="text-muted-foreground">Status</TableHead>
                    <TableHead className="text-muted-foreground">Check In</TableHead>
                    <TableHead className="text-muted-foreground">Check Out</TableHead>
                    <TableHead className="text-muted-foreground">Hours</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedRecords.slice(0, 30).map(r => (
                    <TableRow key={r.id} className="border-border">
                      <TableCell className="font-medium">{r.date}</TableCell>
                      <TableCell>
                        <span className={cn("px-2 py-1 rounded-full text-xs font-medium capitalize", statusBadge[r.status])}>
                          {r.status}
                        </span>
                      </TableCell>
                      <TableCell>{r.checkIn || "—"}</TableCell>
                      <TableCell>{r.checkOut || "—"}</TableCell>
                      <TableCell>{r.hoursWorked}h</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </div>
    </AppLayout_vasanth>
  );
}
