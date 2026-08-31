/**
 * Maintenance service — connects to live API (Phase 4.9).
 */
import { endpoints } from "@/lib/platform/endpoints";
import { api } from "@/lib/platform/http";
import { type WorkOrder } from "./work-order-service";

export interface MaintenancePlan {
  id: string;
  planCode: string;
  planName: string;
  maintenanceType: string;
  frequencyDays: number;
  estimatedDurationHours: number;
  description?: string;
  isActive: boolean;
  createdAt: string;
}

export interface MaintenanceLog {
  id: string;
  workOrderId: string;
  equipmentId: string;
  technicianId?: string;
  maintenanceType: string;
  findings?: string;
  correctiveAction?: string;
  replacedParts?: string;
  laborHours?: number;
  maintenanceCost?: number;
  completedAt: string;
  createdAt: string;
  equipment?: { id: string; assetCode: string; model: string };
  technician?: { id: string; firstName: string; lastName: string };
}

export const maintenanceService = {
  /** GET /maintenance/plans */
  async getPlans(): Promise<MaintenancePlan[]> {
    const res = await api.get<{ data: MaintenancePlan[] }>(endpoints.maintenance.plans);
    return res.data;
  },

  /** GET /maintenance/logs */
  async getLogs(): Promise<MaintenanceLog[]> {
    const res = await api.get<{ data: MaintenanceLog[] }>(endpoints.maintenance.logs);
    return res.data;
  },

  /** GET /maintenance/schedule */
  async getSchedule(): Promise<WorkOrder[]> {
    const res = await api.get<{ data: WorkOrder[] }>(endpoints.maintenance.schedule);
    return res.data;
  },

  /** POST /maintenance/schedule */
  async addSchedule(input: { equipmentId: string; scheduledDate: string; priority: string; title: string }): Promise<WorkOrder> {
    const res = await api.post<{ data: WorkOrder }>(endpoints.maintenance.schedule, input);
    return res.data;
  },

  endpointsContract: endpoints.maintenance,
};
