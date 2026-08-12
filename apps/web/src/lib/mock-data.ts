// Mock data for VEXSUL Industrial Intelligence Cloud Platform (Nigeria / West Africa).
export type EquipmentStatus = "operational" | "maintenance" | "offline" | "critical";
export type WorkOrderStatus = "open" | "in_progress" | "pending_parts" | "completed" | "cancelled";
export type Priority = "critical" | "high" | "medium" | "low";

export const company = {
  name: "PrimeLift Nigeria Ltd.",
  code: "VX-8842-NG",
  plan: "Enterprise",
  branches: 14,
  users: 328,
};

export const companies = [
  { code: "VX-8842-NG", name: "PrimeLift Nigeria Ltd.", region: "Apapa · Lagos" },
  { code: "VX-4410-NG", name: "Savannah Logistics Ltd.", region: "Kano · Kano State" },
  { code: "VX-7712-NG", name: "NigerPort Operations", region: "Port Harcourt · Rivers" },
];

export const kpis = {
  totalEquipment: 1_284,
  online: 1_147,
  offline: 63,
  maintenanceDue: 74,
  openWorkOrders: 42,
  completedThisMonth: 316,
  technicians: 58,
  monthlyCost: 184_620_000, // ₦
};

/** Operations Command Center — live operational summary. */
export const commandCenter = {
  equipmentRunning: 1_147,
  equipmentOffline: 63,
  maintenanceDue: 74,
  criticalAlerts: 6,
  techniciansOnline: 41,
  activeWorkOrders: 42,
  avgResponseMins: 27,
  availabilityPct: 94.6,
};

export const equipment = [
  { id: "EQ-04021", asset: "FLK-04021", model: "Toyota 8FGCU25", category: "Forklift", branch: "Apapa DC-1", status: "operational" as EquipmentStatus, health: 96, hours: 4_812, assignee: "Adebayo Ogunleye", lastService: "2026-06-11" },
  { id: "EQ-04022", asset: "FLK-04022", model: "Hyster H2.5FT", category: "Forklift", branch: "Apapa DC-1", status: "maintenance" as EquipmentStatus, health: 62, hours: 7_245, assignee: "Chioma Nwosu", lastService: "2026-07-02" },
  { id: "EQ-04023", asset: "GEN-11002", model: "Caterpillar C15", category: "Generator", branch: "Onitsha Yard", status: "operational" as EquipmentStatus, health: 88, hours: 12_004, assignee: "Ibrahim Musa", lastService: "2026-05-19" },
  { id: "EQ-04024", asset: "CRN-30014", model: "Liebherr LTM-1050", category: "Crane", branch: "Port Harcourt Terminal", status: "critical" as EquipmentStatus, health: 34, hours: 22_115, assignee: "Esther Udo", lastService: "2026-04-08" },
  { id: "EQ-04025", asset: "FLK-04030", model: "Toyota 8FGCU30", category: "Forklift", branch: "Ikeja DC-2", status: "operational" as EquipmentStatus, health: 91, hours: 3_205, assignee: "Chinedu Okafor", lastService: "2026-07-18" },
  { id: "EQ-04026", asset: "FLK-04031", model: "Crown FC 5250", category: "Forklift", branch: "Ikeja DC-2", status: "offline" as EquipmentStatus, health: 0, hours: 9_112, assignee: "—", lastService: "2026-03-22" },
  { id: "EQ-04027", asset: "WHE-22011", model: "Dematic AGV-Pallet", category: "Warehouse AGV", branch: "Onitsha Yard", status: "operational" as EquipmentStatus, health: 82, hours: 1_784, assignee: "Amina Bello", lastService: "2026-07-01" },
  { id: "EQ-04028", asset: "MFG-88014", model: "Siemens SIMOTICS-XP", category: "Motor", branch: "Ogun Plant", status: "maintenance" as EquipmentStatus, health: 71, hours: 18_402, assignee: "Samuel Adeyemi", lastService: "2026-06-28" },
];

export const workOrders = [
  { id: "WO-2026-01184", title: "Hydraulic leak — mast cylinder", equipment: "FLK-04022", assignee: "Chioma Nwosu", priority: "high" as Priority, status: "in_progress" as WorkOrderStatus, created: "2026-07-22", eta: "2026-07-27" },
  { id: "WO-2026-01185", title: "Load moment sensor recalibration", equipment: "CRN-30014", assignee: "Esther Udo", priority: "critical" as Priority, status: "open" as WorkOrderStatus, created: "2026-07-24", eta: "2026-07-26" },
  { id: "WO-2026-01186", title: "Quarterly PM — 500h service", equipment: "FLK-04021", assignee: "Adebayo Ogunleye", priority: "medium" as Priority, status: "open" as WorkOrderStatus, created: "2026-07-25", eta: "2026-07-30" },
  { id: "WO-2026-01187", title: "Coolant temperature threshold", equipment: "GEN-11002", assignee: "Ibrahim Musa", priority: "high" as Priority, status: "pending_parts" as WorkOrderStatus, created: "2026-07-23", eta: "2026-07-29" },
  { id: "WO-2026-01188", title: "Bearing replacement — drive axle", equipment: "MFG-88014", assignee: "Samuel Adeyemi", priority: "medium" as Priority, status: "in_progress" as WorkOrderStatus, created: "2026-07-21", eta: "2026-07-28" },
  { id: "WO-2026-01189", title: "Firmware update — telematics module", equipment: "WHE-22011", assignee: "Amina Bello", priority: "low" as Priority, status: "completed" as WorkOrderStatus, created: "2026-07-18", eta: "2026-07-20" },
  { id: "WO-2026-01190", title: "Battery cell diagnostic", equipment: "FLK-04030", assignee: "Chinedu Okafor", priority: "medium" as Priority, status: "open" as WorkOrderStatus, created: "2026-07-25", eta: "2026-07-31" },
];

export const activity = [
  { at: "10:42", user: "Chioma Nwosu", action: "closed sub-task", target: "WO-2026-01184 · Seal replacement" },
  { at: "10:31", user: "System", action: "raised critical alert on", target: "CRN-30014 (Load moment >108%)" },
  { at: "09:58", user: "Adebayo Ogunleye", action: "uploaded 3 photos to", target: "WO-2026-01186" },
  { at: "09:12", user: "Ibrahim Musa", action: "requested parts for", target: "WO-2026-01187 · Coolant hose kit" },
  { at: "08:47", user: "Esther Udo", action: "acknowledged", target: "WO-2026-01185" },
  { at: "08:20", user: "Amina Bello", action: "signed off", target: "PM checklist · WHE-22011" },
];

export const notifications = [
  { id: "N1", severity: "critical", title: "Load moment exceeded 108% on CRN-30014", meta: "Port Harcourt Terminal · 12 min ago", read: false },
  { id: "N2", severity: "warning", title: "Coolant temperature trending above 92°C on GEN-11002", meta: "Onitsha Yard · 34 min ago", read: false },
  { id: "N3", severity: "info", title: "PM window opens tomorrow for 12 assets in Apapa DC-1", meta: "1 hr ago", read: false },
  { id: "N4", severity: "success", title: "WO-2026-01189 completed by Amina Bello", meta: "2 hr ago", read: true },
  { id: "N5", severity: "warning", title: "Battery health <70% on FLK-04022", meta: "3 hr ago", read: true },
  { id: "N6", severity: "info", title: "Firmware v4.11.2 available for 18 telematics devices", meta: "Yesterday", read: true },
];

export const maintenanceTrend = [
  { m: "Jan", planned: 210, unplanned: 44 },
  { m: "Feb", planned: 232, unplanned: 51 },
  { m: "Mar", planned: 258, unplanned: 39 },
  { m: "Apr", planned: 271, unplanned: 47 },
  { m: "May", planned: 290, unplanned: 41 },
  { m: "Jun", planned: 304, unplanned: 36 },
  { m: "Jul", planned: 316, unplanned: 28 },
];

export const downtimeSeries = [
  { d: "W1", hrs: 42 },
  { d: "W2", hrs: 38 },
  { d: "W3", hrs: 51 },
  { d: "W4", hrs: 29 },
  { d: "W5", hrs: 33 },
  { d: "W6", hrs: 22 },
  { d: "W7", hrs: 19 },
  { d: "W8", hrs: 24 },
];

/** Hero visualization — fleet availability vs utilization, trailing 24h. */
export const availabilitySeries = Array.from({ length: 24 }, (_, i) => {
  const base = 92 + Math.sin(i / 2.6) * 3.4;
  return {
    t: `${String(i).padStart(2, "0")}:00`,
    availability: Number((base + (i % 5 === 0 ? 1.2 : 0)).toFixed(1)),
    utilization: Number((base - 12 + Math.cos(i / 3.1) * 5).toFixed(1)),
    alerts: i % 7 === 0 ? 3 : i % 4 === 0 ? 1 : 0,
  };
});

/** Operational cost by category, in ₦ millions. */
export const costBreakdown = [
  { c: "Parts", value: 62.4 },
  { c: "Labour", value: 48.1 },
  { c: "Diesel", value: 39.7 },
  { c: "Contractors", value: 21.3 },
  { c: "Logistics", value: 13.1 },
];

export const technicianPerformance = [
  { name: "Adebayo Ogunleye", branch: "Apapa DC-1", closed: 38, sla: 97, avgHrs: 3.4, status: "on_shift" },
  { name: "Chioma Nwosu", branch: "Apapa DC-1", closed: 34, sla: 94, avgHrs: 3.9, status: "on_shift" },
  { name: "Ibrahim Musa", branch: "Onitsha Yard", closed: 29, sla: 91, avgHrs: 4.6, status: "on_shift" },
  { name: "Esther Udo", branch: "Port Harcourt Terminal", closed: 27, sla: 88, avgHrs: 5.1, status: "on_call" },
  { name: "Samuel Adeyemi", branch: "Ogun Plant", closed: 24, sla: 86, avgHrs: 5.8, status: "off_shift" },
];

export const statusDistribution = [
  { name: "Operational", value: 1147, key: "operational" },
  { name: "Maintenance", value: 74, key: "maintenance" },
  { name: "Offline", value: 63, key: "offline" },
];

export const branches = [
  { id: "B1", name: "Apapa DC-1", city: "Apapa", country: "Nigeria", assets: 214, users: 46 },
  { id: "B2", name: "Ikeja DC-2", city: "Ikeja", country: "Nigeria", assets: 188, users: 39 },
  { id: "B3", name: "Onitsha Yard", city: "Onitsha", country: "Nigeria", assets: 156, users: 31 },
  { id: "B4", name: "Port Harcourt Terminal", city: "Port Harcourt", country: "Nigeria", assets: 244, users: 58 },
  { id: "B5", name: "Ogun Plant", city: "Ogun", country: "Nigeria", assets: 312, users: 84 },
];

/** Industrial Operations Map — approximate positions on a Nigeria outline (0–100 grid). */
export const sites = [
  { id: "S1", name: "Apapa DC-1", type: "Distribution Centre", city: "Apapa · Lagos", assets: 214, alerts: 2, status: "operational" as EquipmentStatus, x: 17, y: 74 },
  { id: "S2", name: "Ikeja DC-2", type: "Warehouse", city: "Ikeja · Lagos", assets: 188, alerts: 0, status: "operational" as EquipmentStatus, x: 19, y: 68 },
  { id: "S3", name: "Ogun Plant", type: "Manufacturing", city: "Abeokuta · Ogun", assets: 312, alerts: 1, status: "maintenance" as EquipmentStatus, x: 24, y: 63 },
  { id: "S4", name: "Ibadan Hub", type: "Distribution Centre", city: "Ibadan · Oyo", assets: 96, alerts: 0, status: "operational" as EquipmentStatus, x: 26, y: 56 },
  { id: "S5", name: "Onitsha Yard", type: "Industrial Site", city: "Onitsha · Anambra", assets: 156, alerts: 1, status: "operational" as EquipmentStatus, x: 52, y: 66 },
  { id: "S6", name: "Aba Works", type: "Manufacturing", city: "Aba · Abia", assets: 74, alerts: 0, status: "operational" as EquipmentStatus, x: 60, y: 74 },
  { id: "S7", name: "Port Harcourt Terminal", type: "Port Terminal", city: "Port Harcourt · Rivers", assets: 244, alerts: 3, status: "critical" as EquipmentStatus, x: 57, y: 84 },
  { id: "S8", name: "Kaduna Depot", type: "Fleet Depot", city: "Kaduna · Kaduna", assets: 62, alerts: 0, status: "operational" as EquipmentStatus, x: 44, y: 30 },
  { id: "S9", name: "Kano North", type: "Warehouse", city: "Kano · Kano", assets: 58, alerts: 1, status: "maintenance" as EquipmentStatus, x: 52, y: 16 },
];

export const users = [
  { id: "U1", name: "Adebayo Ogunleye", email: "a.ogunleye@primelift.ng", role: "Lead Technician", branch: "Apapa DC-1", status: "active" },
  { id: "U2", name: "Chioma Nwosu", email: "c.nwosu@primelift.ng", role: "Technician", branch: "Apapa DC-1", status: "active" },
  { id: "U3", name: "Ibrahim Musa", email: "i.musa@primelift.ng", role: "Reliability Engineer", branch: "Onitsha Yard", status: "active" },
  { id: "U4", name: "Esther Udo", email: "e.udo@primelift.ng", role: "Site Supervisor", branch: "Port Harcourt Terminal", status: "active" },
  { id: "U5", name: "Chinedu Okafor", email: "c.okafor@primelift.ng", role: "Technician", branch: "Ikeja DC-2", status: "active" },
  { id: "U6", name: "Samuel Adeyemi", email: "s.adeyemi@primelift.ng", role: "Maintenance Planner", branch: "Ogun Plant", status: "invited" },
  { id: "U7", name: "Amina Bello", email: "a.bello@primelift.ng", role: "AGV Specialist", branch: "Onitsha Yard", status: "active" },
];

export const naira = (n: number, opts: { compact?: boolean } = {}) =>
  opts.compact
    ? `₦${n >= 1_000_000_000 ? (n / 1_000_000_000).toFixed(1) + "bn" : n >= 1_000_000 ? (n / 1_000_000).toFixed(1) + "m" : (n / 1_000).toFixed(0) + "k"}`
    : `₦${n.toLocaleString("en-NG")}`;
