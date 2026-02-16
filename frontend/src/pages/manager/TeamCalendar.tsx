import { useState } from "react";
import { AppLayout_vasanth } from "@/components/AppLayout";
import { useAttendanceStore_vasanth } from "@/stores/attendanceStore";
import { MOCK_EMPLOYEES_VASANTH } from "@/data/mockData";
import { AttendanceCalendar_vasanth } from "@/components/AttendanceCalendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function TeamCalendar_vasanth() {
  const { records_vasanth } = useAttendanceStore_vasanth();
  const [selectedEmployee_vasanth, setSelectedEmployee_vasanth] = useState("all");
  const employees = MOCK_EMPLOYEES_VASANTH.filter(e => e.role === "employee");

  const filteredRecords = selectedEmployee_vasanth === "all"
    ? records_vasanth
    : records_vasanth.filter(r => r.employeeId === selectedEmployee_vasanth);

  return (
    <AppLayout_vasanth>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Team Calendar</h2>
            <p className="text-muted-foreground text-sm">View team attendance on calendar</p>
          </div>
          <Select value={selectedEmployee_vasanth} onValueChange={setSelectedEmployee_vasanth}>
            <SelectTrigger className="w-full sm:w-56 bg-secondary border-border">
              <SelectValue placeholder="Select Employee" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              <SelectItem value="all">All Employees</SelectItem>
              {employees.map(e => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <AttendanceCalendar_vasanth records={filteredRecords} />
      </div>
    </AppLayout_vasanth>
  );
}
