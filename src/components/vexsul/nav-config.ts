import {
  LayoutDashboard,
  Boxes,
  Wrench,
  ClipboardList,
  FileBarChart2,
  Bell,
  LineChart,
  Users,
  Building2,
  Settings,
  LifeBuoy,
  Radio,
  Map,
  Cpu,
  Brain,
  QrCode,
  HardHat,
} from "lucide-react";

export type NavItem = {
  label: string;
  to?: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  exact?: boolean;
  badge?: string;
  tag?: string;
  soon?: boolean;
};

export const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [
      { label: "Command Center", to: "/app", icon: LayoutDashboard, exact: true },
      { label: "Analytics", to: "/app/analytics", icon: LineChart },
      { label: "Reports", to: "/app/reports", icon: FileBarChart2 },
      { label: "Notifications", to: "/app/notifications", icon: Bell, badge: "6" },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Assets", to: "/app/assets", icon: Boxes },
      { label: "Maintenance", to: "/app/maintenance", icon: Wrench },
      { label: "Work Orders", to: "/app/work-orders", icon: ClipboardList, badge: "42" },
      { label: "Devices", to: "/app/devices", icon: Radio, tag: "Beta" },
      { label: "Site Map", icon: Map, soon: true },
      { label: "Technicians", icon: HardHat, soon: true },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { label: "IoT Telemetry", icon: Cpu, soon: true },
      { label: "Predictive AI", icon: Brain, soon: true },
      { label: "Asset Passport", icon: QrCode, soon: true },
    ],
  },
  {
    label: "Administration",
    items: [
      { label: "Users & Roles", to: "/app/users", icon: Users },
      { label: "Company", to: "/app/company", icon: Building2 },
      { label: "Settings", to: "/app/settings", icon: Settings },
      { label: "Help & Support", to: "/app/help", icon: LifeBuoy },
    ],
  },
];
