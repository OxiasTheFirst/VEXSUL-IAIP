/**
 * User & role types — from docs/architecture/DATABASE_ARCHITECTURE_V3.md §1
 * (Core Platform) and docs/architecture/SOFTWARE_ARCHITECTURE_V3.md §6.
 *
 * NOTE: apps/web/src/lib/platform/rbac.ts defines the actual, currently
 * enforced (client-side only) role/permission matrix, including a
 * `supervisor` role not listed in Architecture V3 Volume 1 — see
 * SOFTWARE_ARCHITECTURE_V3.md §6 for that flagged discrepancy. This
 * package's UserRole is the Volume-1-aligned superset; rbac.ts remains
 * authoritative for what apps/web actually enforces today.
 */

export type UserRole =
  | "super_admin"
  | "company_admin"
  | "manager"
  | "supervisor"
  | "technician"
  | "operator"
  | "auditor"
  | "viewer";

export type UserStatus = "active" | "inactive" | "suspended";

export type CompanyStatus = "active" | "inactive" | "suspended";
