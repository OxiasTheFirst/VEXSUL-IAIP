/**
 * Work order service — updated to use live API (Phase 4.9).
 */
import { endpoints } from "@/lib/platform/endpoints";
import { api } from "@/lib/platform/http";
import { type Priority, type WorkOrderStatus } from "@/lib/mock-data";

export interface WorkOrder {
  id: string;
  title: string;
  description?: string;
  equipmentId: string;
  assignedTo?: string;
  priority: Priority;
  status: WorkOrderStatus;
  scheduledDate?: string;
  createdAt: string;
  workOrderNumber: string;
  equipment?: { id: string; assetCode: string; model: string };
  assignedUser?: { id: string; firstName: string; lastName: string };
}

export const workOrderService = {
  /** GET /work-orders */
  async list(filters?: { status?: WorkOrderStatus; priority?: Priority }): Promise<WorkOrder[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.priority) params.append("priority", filters.priority);
    
    const qs = params.toString();
    const url = qs ? `${endpoints.workOrders.list}?${qs}` : endpoints.workOrders.list;
    const res = await api.get<{ data: WorkOrder[] }>(url);
    return res.data;
  },

  /** GET /work-orders/:id */
  async get(id: string): Promise<WorkOrder | undefined> {
    try {
      const res = await api.get<{ data: WorkOrder }>(endpoints.workOrders.detail(id));
      return res.data;
    } catch {
      return undefined;
    }
  },

  /** POST /work-orders */
  async create(input: { title: string; equipmentId: string; assigneeId?: string; priority: Priority; scheduledDate?: string }): Promise<WorkOrder> {
    const res = await api.post<{ data: WorkOrder }>(endpoints.workOrders.create, input);
    return res.data;
  },

  /** POST /work-orders/:id/assign */
  async assign(id: string, assigneeId: string): Promise<WorkOrder | undefined> {
    try {
      const res = await api.post<{ data: WorkOrder }>(endpoints.workOrders.assign(id), { assigneeId });
      return res.data;
    } catch {
      return undefined;
    }
  },

  endpointsContract: endpoints.workOrders,
};
