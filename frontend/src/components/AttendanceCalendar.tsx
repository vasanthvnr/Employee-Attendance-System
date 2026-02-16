import { useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, isSameDay } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AttendanceRecord_vasanth, AttendanceStatus_vasanth } from "@/data/mockData";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface AttendanceCalendarProps {
  records: AttendanceRecord_vasanth[];
  onMonthChange?: (date: Date) => void;
}

const statusColors: Record<AttendanceStatus_vasanth, string> = {
  present: "bg-status-present",
  absent: "bg-status-absent",
  late: "bg-status-late",
  halfday: "bg-status-halfday",
};

const statusLabels: Record<AttendanceStatus_vasanth, string> = {
  present: "Present",
  absent: "Absent",
  late: "Late",
  halfday: "Half-Day",
};

export function AttendanceCalendar_vasanth({ records, onMonthChange }: AttendanceCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord_vasanth | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPadding = getDay(monthStart);

  const handlePrev = () => {
    const newMonth = subMonths(currentMonth, 1);
    setCurrentMonth(newMonth);
    onMonthChange?.(newMonth);
  };

  const handleNext = () => {
    const newMonth = addMonths(currentMonth, 1);
    setCurrentMonth(newMonth);
    onMonthChange?.(newMonth);
  };

  const getRecordForDate = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return records.find(r => r.date === dateStr);
  };

  return (
    <>
      <div className="glass-card rounded-xl p-4 sm:p-6">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" size="icon" onClick={handlePrev}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h3 className="text-lg font-semibold text-foreground">{format(currentMonth, "MMMM yyyy")}</h3>
          <Button variant="ghost" size="icon" onClick={handleNext}>
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
            <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: startPadding }).map((_, i) => (
            <div key={`pad-${i}`} className="aspect-square" />
          ))}
          {days.map(day => {
            const record = getRecordForDate(day);
            const isWeekend = getDay(day) === 0 || getDay(day) === 6;
            const isToday = isSameDay(day, new Date());

            return (
              <button
                key={day.toISOString()}
                onClick={() => record && setSelectedRecord(record)}
                className={cn(
                  "aspect-square rounded-lg flex flex-col items-center justify-center text-sm transition-all relative",
                  isWeekend && "text-muted-foreground/40",
                  !isWeekend && !record && "text-muted-foreground",
                  record && "cursor-pointer hover:ring-2 hover:ring-primary/50",
                  isToday && "ring-2 ring-primary"
                )}
              >
                <span className="text-xs sm:text-sm">{format(day, "d")}</span>
                {record && (
                  <div className={cn("w-2 h-2 rounded-full mt-0.5", statusColors[record.status])} />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-border">
          {(Object.entries(statusLabels) as [AttendanceStatus_vasanth, string][]).map(([key, label]) => (
            <div key={key} className="flex items-center gap-2">
              <div className={cn("w-3 h-3 rounded-full", statusColors[key])} />
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={!!selectedRecord} onOpenChange={() => setSelectedRecord(null)}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle>Attendance Details</DialogTitle>
          </DialogHeader>
          {selectedRecord && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className={cn("w-4 h-4 rounded-full", statusColors[selectedRecord.status])} />
                <span className="font-medium capitalize">{selectedRecord.status}</span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Date</p>
                  <p className="font-medium">{selectedRecord.date}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Hours Worked</p>
                  <p className="font-medium">{selectedRecord.hoursWorked}h</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Check In</p>
                  <p className="font-medium">{selectedRecord.checkIn || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Check Out</p>
                  <p className="font-medium">{selectedRecord.checkOut || "—"}</p>
                </div>
              </div>
              {selectedRecord.notes && (
                <div>
                  <p className="text-sm text-muted-foreground">Notes</p>
                  <p className="text-sm">{selectedRecord.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
