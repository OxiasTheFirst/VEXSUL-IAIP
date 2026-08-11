/**
 * DRAFT contracts for the Work Orders endpoints in
 * docs/architecture/API_SPECIFICATION_V3.md ("Work Orders"). Not
 * consumed by apps/web or apps/api yet — see this package's README.md.
 */

export type WorkOrderPriority = "low" | "medium" | "high" | "critical";

// Note: the database architecture's work_order_status enum (draft,
// pending, assigned, in_progress, completed, cancelled) is more
// granular than apps/web's current mock WorkOrderStatus (open,
// in_progress, pending_parts, completed, cancelled) — see
// docs/architecture/DATABASE_ARCHITECTURE_V3.md §3 for the flagged
// reconciliation note. This contract uses the database-aligned set;
// apps/web's mock service is NOT yet updated to match.
export type WorkOrderStatus = "draft" | "pending" | "assigned" | "in_progress" | "completed" | "cancelled";

export type WorkOrderDto = {
  id: string;
  workOrderNumber: string;
  equipmentId: string;
  assignedTo?: string;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;
  title: string;
  scheduledDate?: string;
};

export type CreateWorkOrderRequest = {
  equipmentId: string;
  title: string;
  description?: string;
  priority: WorkOrderPriority;
  assignedTo?: string;
  scheduledDate?: string;
};
