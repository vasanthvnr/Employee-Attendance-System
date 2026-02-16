import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  trend?: { value: number; positive: boolean };
  variant?: "default" | "present" | "absent" | "late" | "halfday";
}

const variantStyles = {
  default: "border-border/50",
  present: "border-status-present/30",
  absent: "border-status-absent/30",
  late: "border-status-late/30",
  halfday: "border-status-halfday/30",
};

const iconBg = {
  default: "bg-primary/10 text-primary",
  present: "bg-status-present/10 text-status-present",
  absent: "bg-status-absent/10 text-status-absent",
  late: "bg-status-late/10 text-status-late",
  halfday: "bg-status-halfday/10 text-status-halfday",
};

export function StatsCard_vasanth({ title, value, subtitle, icon, trend, variant = "default" }: StatsCardProps) {
  return (
    <div className={cn("glass-card rounded-xl p-5 animate-slide-up", variantStyles[variant])}>
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold tracking-tight text-foreground">{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          {trend && (
            <p className={cn("text-xs font-medium", trend.positive ? "status-present-text" : "status-absent-text")}>
              {trend.positive ? "↑" : "↓"} {Math.abs(trend.value)}% vs last month
            </p>
          )}
        </div>
        <div className={cn("p-3 rounded-lg", iconBg[variant])}>
          {icon}
        </div>
      </div>
    </div>
  );
}
