import { useAuthStore_vasanth, useAttendanceStore_vasanth } from "@/stores/attendanceStore";
import { AppLayout_vasanth } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { LogIn, LogOut, Clock, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { useState, useEffect } from "react";

export default function MarkAttendance_vasanth() {
  const { currentUser_vasanth } = useAuthStore_vasanth();
  const { todayStatus_vasanth, todayEvents_vasanth, checkIn_vasanth, checkOut_vasanth, checkInAsync, checkOutAsync } = useAttendanceStore_vasanth();
  const { toast } = useToast();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCheckIn = () => {
    if (currentUser_vasanth) {
      // use strict async check-in and show success/failure
      (async () => {
        const res = await checkInAsync(currentUser_vasanth.id);
        if (res?.success) {
          toast({ title: "Checked In!", description: `You checked in at ${format(new Date(), "hh:mm a")}` });
        } else {
          console.warn('Check-in error', res);
          toast({ title: "Error", description: res?.message || 'Check-in failed', variant: "destructive" });
        }
      })();
    }
  };

  const handleCheckOut = () => {
    if (currentUser_vasanth) {
      (async () => {
        const res = await checkOutAsync(currentUser_vasanth.id);
        if (res?.success) {
          toast({ title: "Checked Out!", description: `You checked out at ${format(new Date(), "hh:mm a")}` });
        } else {
          console.warn('Check-out error', res);
          toast({ title: "Error", description: res?.message || 'Check-out failed', variant: "destructive" });
        }
      })();
    }
  };

  return (
    <AppLayout_vasanth>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Mark Attendance</h2>
          <p className="text-muted-foreground text-sm">Check in and out for today</p>
        </div>

        {/* Live Clock */}
        <div className="glass-card rounded-2xl p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Clock className="h-10 w-10 text-primary" />
          </div>
          <p className="text-5xl font-bold text-foreground font-mono tracking-wider">
            {format(currentTime, "HH:mm:ss")}
          </p>
          <p className="text-muted-foreground mt-2">{format(currentTime, "EEEE, MMMM d, yyyy")}</p>

          <div className="flex items-center justify-center gap-2 mt-4 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>Office Location</span>
          </div>
        </div>

        {/* Check In/Out Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Button
            onClick={handleCheckIn}
            // allow repeated check-ins
            className="h-20 text-lg font-semibold rounded-xl bg-status-present hover:bg-status-present/90 text-primary-foreground disabled:opacity-40"
          >
            <LogIn className="h-6 w-6 mr-3" />
            Check In
          </Button>
          <Button
            onClick={handleCheckOut}
            disabled={!todayStatus_vasanth.hasOpenSession}
            className="h-20 text-lg font-semibold rounded-xl bg-status-absent hover:bg-status-absent/90 text-destructive-foreground disabled:opacity-40"
          >
            <LogOut className="h-6 w-6 mr-3" />
            Check Out
          </Button>
        </div>

        {/* Status Info */}
        <div className="glass-card rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-4">Today's Activity</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-border">
              <span className="text-muted-foreground text-sm">Check In</span>
              <span className="font-medium text-sm">{todayStatus_vasanth.checkInTime || "—"}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border">
              <span className="text-muted-foreground text-sm">Check Out</span>
              <span className="font-medium text-sm">{todayStatus_vasanth.checkOutTime || "—"}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-muted-foreground text-sm">Status</span>
              <span className={`text-sm font-medium px-3 py-1 rounded-full ${
                !todayStatus_vasanth.checkedIn ? "bg-muted text-muted-foreground" :
                todayStatus_vasanth.hasOpenSession ? "bg-status-late/10 status-late-text" :
                "bg-status-present/10 status-present-text"
              }`}>
                {!todayStatus_vasanth.checkedIn ? "Pending" : todayStatus_vasanth.hasOpenSession ? "In Progress" : "Completed"}
              </span>
            </div>
            {/* Events list */}
            {todayEvents_vasanth && todayEvents_vasanth.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm text-muted-foreground mb-2">Events</h4>
                <ul className="space-y-2">
                  {todayEvents_vasanth.map((ev, idx) => (
                    <li key={idx} className="flex justify-between items-center text-sm">
                      <span className="font-medium">{ev.type === 'in' ? 'Check In' : 'Check Out'}</span>
                      <span className="text-muted-foreground">{ev.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout_vasanth>
  );
}
