/**
 * Work order service — see equipment-service.ts for the mock/live swap pattern.
 */
import { endpoints } from "@/lib/platform/endpoints";
import { workOrders, type Priority, type WorkOrderStatus } from "@/lib/mock-data";

export type WorkOrder = (typeof workOrders)[number];

const NETWORK_DELAY_MS = 220;
function delay<T>(value: T, ms = NETWORK_DELAY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

// In-memory mutable store so create/assign feel real within a session.
let store: WorkOrder[] = [...workOrders];
let sequence = store.length + 1;

export const workOrderService = {
  /** GET /work-orders */
  async list(filters?: { status?: WorkOrderStatus; priority?: Priority }): Promise<WorkOrder[]> {
    let rows = store;
    if (filters?.status) rows = rows.filter((w) => w.status === filters.status);
    if (filters?.priority) rows = rows.filter((w) => w.priority === filters.priority);
    return delay([...rows]);
  },

  /** GET /work-orders/:id */
  async get(id: string): Promise<WorkOrder | undefined> {
    return delay(store.find((w) => w.id === id));
  },

  /** POST /work-orders */
  async create(input: { title: string; equipment: string; assignee: string; priority: Priority; eta: string }): Promise<WorkOrder> {
    const id = `WO-2026-${String(1183 + sequence++).padStart(5, "0")}`;
    const record: WorkOrder = {
      id,
      title: input.title,
      equipment: input.equipment,
      assignee: input.assignee,
      priority: input.priority,
      status: "open",
      created: new Date().toISOString().slice(0, 10),
      eta: input.eta,
    };
    store = [record, ...store];
    return delay(record, 400);
  },

  /** POST /work-orders/:id/assign */
  async assign(id: string, assignee: string): Promise<WorkOrder | undefined> {
    store = store.map((w) => (w.id === id ? { ...w, assignee } : w));
    return delay(store.find((w) => w.id === id), 300);
  },

  endpointsContract: endpoints.workOrders,
};
