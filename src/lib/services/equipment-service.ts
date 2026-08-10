/**
 * Equipment service — clean boundary between the UI and its data source.
 *
 * Today every method resolves from `mock-data.ts` behind a fake network
 * delay. When the FastAPI backend described in `lib/platform/endpoints.ts`
 * is deployed, only the function bodies below change (to `api.get(...)`
 * calls) — no consuming component needs to change.
 */
import { endpoints } from "@/lib/platform/endpoints";
import { equipment, type EquipmentStatus } from "@/lib/mock-data";

export type Equipment = (typeof equipment)[number];

const NETWORK_DELAY_MS = 220;

function delay<T>(value: T, ms = NETWORK_DELAY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

let store: Equipment[] = [...equipment];
let sequence = store.length + 1;

export const equipmentService = {
  /** GET /equipment (see endpoints.equipment.list) */
  async list(filters?: { status?: EquipmentStatus; branch?: string; search?: string }): Promise<Equipment[]> {
    let rows = store;
    if (filters?.status) rows = rows.filter((e) => e.status === filters.status);
    if (filters?.branch) rows = rows.filter((e) => e.branch === filters.branch);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      rows = rows.filter(
        (e) => e.asset.toLowerCase().includes(q) || e.model.toLowerCase().includes(q) || e.id.toLowerCase().includes(q),
      );
    }
    return delay(rows);
  },

  /** GET /equipment/:id (see endpoints.equipment.detail) */
  async get(id: string): Promise<Equipment | undefined> {
    return delay(store.find((e) => e.id === id || e.asset === id));
  },

  /** POST /equipment (see endpoints.equipment.list) */
  async create(input: { asset: string; model: string; category: string; branch: string; assignee: string }): Promise<Equipment> {
    const id = `EQ-${String(4020 + sequence++).padStart(5, "0")}`;
    const record: Equipment = {
      id,
      asset: input.asset,
      model: input.model,
      category: input.category,
      branch: input.branch,
      status: "operational",
      health: 100,
      hours: 0,
      assignee: input.assignee,
      lastService: new Date().toISOString().slice(0, 10),
    };
    store = [record, ...store];
    return delay(record, 400);
  },

  endpointsContract: endpoints.equipment,
};
