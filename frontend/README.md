# AttendEase — Employee Attendance System

A modern, professional Employee Attendance System built with React, Zustand, Recharts, and Tailwind CSS.

## Features

### Employee Portal
- **Dashboard** — Stats cards, weekly bar chart, monthly pie chart, today's status banner
- **Mark Attendance** — Live clock, quick Check In / Check Out buttons
- **Attendance History** — Calendar view with color-coded days (Green=Present, Red=Absent, Yellow=Late, Orange=Half-Day) + table view. Click dates for details.
- **Profile** — Employee information display

### Manager Portal
- **Dashboard** — Team stats, weekly trends, attendance rate chart, recent activity feed
- **All Employees Attendance** — Searchable/filterable table by employee, date, status
- **Team Calendar** — Calendar view filterable by employee
- **Reports** — Date range picker, employee filter, summary stats, CSV export

## Quick Start

```bash
npm install
npm run dev
```

## Demo Login

Use the **Quick Demo Login** buttons on the login page:
- **Employee**: `vasanth@company.com` (any password)
- **Manager**: `suresh@company.com` (any password)

## Tech Stack

React 18 · Zustand · Recharts · Tailwind CSS · shadcn/ui · React Router · date-fns

## Unique Variable Names (vasanth convention)

- `useAuthStore_vasanth`, `useAttendanceStore_vasanth` — Zustand stores
- `AttendanceRecord_vasanth`, `Employee_vasanth` — Data types
- `StatsCard_vasanth`, `AttendanceCalendar_vasanth`, `AppLayout_vasanth` — Components
