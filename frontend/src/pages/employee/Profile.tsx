import { useAuthStore_vasanth } from "@/stores/attendanceStore";
import { AppLayout_vasanth } from "@/components/AppLayout";
import { User, Mail, Phone, Building, Briefcase, Calendar } from "lucide-react";

export default function ProfilePage_vasanth() {
  const { currentUser_vasanth } = useAuthStore_vasanth();

  const fields = [
    { icon: Mail, label: "Email", value: currentUser_vasanth?.email },
    { icon: Phone, label: "Phone", value: currentUser_vasanth?.phone || "Not set" },
    { icon: Building, label: "Department", value: currentUser_vasanth?.department },
    { icon: Briefcase, label: "Position", value: currentUser_vasanth?.position },
    { icon: Calendar, label: "Join Date", value: currentUser_vasanth?.joinDate },
  ];

  return (
    <AppLayout_vasanth>
      <div className="max-w-2xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold text-foreground">Profile</h2>

        <div className="glass-card rounded-2xl p-8 text-center">
          <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl font-bold text-primary">{currentUser_vasanth?.avatar}</span>
          </div>
          <h3 className="text-xl font-bold text-foreground">{currentUser_vasanth?.name}</h3>
          <p className="text-sm text-muted-foreground capitalize">{currentUser_vasanth?.role}</p>
        </div>

        <div className="glass-card rounded-xl p-5 space-y-4">
          {fields.map(f => (
            <div key={f.label} className="flex items-center gap-4 py-3 border-b border-border last:border-0">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <f.icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{f.label}</p>
                <p className="text-sm font-medium text-foreground">{f.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout_vasanth>
  );
}
