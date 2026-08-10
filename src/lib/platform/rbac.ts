/**
 * Role-Based Access Control matrix — Architecture V3 · Volume 1 & 3.
 * The UI hides or disables affordances using `can()`; the backend re-checks
 * every permission server-side (Volume 4, "Business Rules").
 */

export type Role =
  | "super_admin"
  | "company_admin"
  | "manager"
  | "supervisor"
  | "technician"
  | "operator"
  | "auditor"
  | "viewer";

export type Permission =
  | "asset.read" | "asset.write" | "asset.delete"
  | "passport.read" | "passport.write"
  | "device.read" | "device.write"
  | "telemetry.read"
  | "maintenance.read" | "maintenance.write"
  | "workorder.read" | "workorder.write" | "workorder.assign" | "workorder.close"
  | "inspection.read" | "inspection.write"
  | "report.read" | "report.export"
  | "analytics.read"
  | "user.read" | "user.write"
  | "company.read" | "company.write"
  | "simulation.control"
  | "audit.read";

const READ_ONLY: Permission[] = [
  "asset.read", "passport.read", "device.read", "telemetry.read",
  "maintenance.read", "workorder.read", "inspection.read", "report.read", "analytics.read",
];

export const rolePermissions: Record<Role, Permission[] | "*"> = {
  super_admin: "*",
  company_admin: "*",
  manager: [
    ...READ_ONLY,
    "asset.write", "passport.write", "device.write",
    "maintenance.write", "workorder.write", "workorder.assign", "workorder.close",
    "inspection.write", "report.export", "user.read", "company.read",
  ],
  supervisor: [...READ_ONLY, "workorder.assign", "workorder.write", "inspection.write", "report.export", "user.read"],
  technician: [...READ_ONLY, "workorder.write", "workorder.close", "maintenance.write", "inspection.write"],
  operator: ["asset.read", "passport.read", "telemetry.read", "workorder.read", "inspection.write"],
  auditor: [...READ_ONLY, "audit.read", "report.export"],
  viewer: READ_ONLY,
};

export const roleLabels: Record<Role, string> = {
  super_admin: "Super Admin",
  company_admin: "Company Admin",
  manager: "Maintenance Manager",
  supervisor: "Supervisor",
  technician: "Technician",
  operator: "Operator",
  auditor: "Auditor",
  viewer: "Viewer",
};

export function can(role: Role | undefined, permission: Permission): boolean {
  if (!role) return false;
  const granted = rolePermissions[role];
  return granted === "*" || granted.includes(permission);
}

export function canAny(role: Role | undefined, permissions: Permission[]): boolean {
  return permissions.some((p) => can(role, p));
}
