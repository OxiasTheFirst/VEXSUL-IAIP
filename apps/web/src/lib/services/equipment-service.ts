import { api } from "@/lib/platform/http";
import { endpoints } from "@/lib/platform/endpoints";
import { type EquipmentStatus } from "@/lib/types";
export interface Equipment {
  id: string;
  asset: string;
  model: string;
  category: string;
  branch: string;
  status: EquipmentStatus;
  health: number;
  hours: number;
  assignee: string;
  lastService: string;
}

let store: Equipment[] = [];

let sequence = 1;

function mapBackendToEquipment(item: any): Equipment {
  const statusMap: Record<string, EquipmentStatus> = {
    active: "operational",
    operational: "operational",
    maintenance: "maintenance",
    offline: "offline",
    idle: "operational",
    retired: "offline",
  };

  const healthMap: Record<string, number> = {
    excellent: 100,
    good: 90,
    warning: 65,
    critical: 40,
  };

  const health =
    typeof item.healthStatus === "string"
      ? (healthMap[item.healthStatus.toLowerCase()] ?? 85)
      : typeof item.health === "number"
        ? item.health
        : 90;

  const status: EquipmentStatus =
    statusMap[item.operationalStatus?.toLowerCase()] ||
    statusMap[item.status?.toLowerCase()] ||
    "operational";

  return {
    id: item.id || item.assetCode,
    asset: item.assetCode || item.asset || item.id,
    model: item.model || "Industrial Equipment",
    category: item.category?.name || item.category || "General",
    branch: item.site?.name || item.currentLocation || item.branch || "Main Facility",
    status,
    health,
    hours: Number(item.runtimeHours ?? item.hours ?? 0),
    assignee: item.notes?.replace(/^Assigned to /, "") || item.assignee || "Assigned Operator",
    lastService: item.updatedAt
      ? String(item.updatedAt).slice(0, 10)
      : item.lastService || new Date().toISOString().slice(0, 10),
  };
}

export const equipmentService = {
  /** GET /equipment (see endpoints.equipment.list) */
  async list(filters?: {
    status?: EquipmentStatus | string;
    branch?: string;
    category?: string;
    search?: string;
  }): Promise<Equipment[]> {
    try {
      const query: Record<string, string | undefined> = {};
      if (filters?.status && filters.status !== "All") query.status = filters.status;
      if (filters?.branch && filters.branch !== "All") query.branch = filters.branch;
      if (filters?.category && filters.category !== "All") query.categoryId = filters.category;
      if (filters?.search) query.search = filters.search;

      const res = await api.get<{ data: any[]; meta?: any }>(endpoints.equipment.list, { query });
      if (res && Array.isArray(res.data)) {
        return res.data.map(mapBackendToEquipment);
      }
    } catch (err) {
      console.warn("Falling back to local equipment store:", err);
    }

    let rows = store;
    if (filters?.status && filters.status !== "All") rows = rows.filter((e) => e.status === filters.status);
    if (filters?.branch && filters.branch !== "All") rows = rows.filter((e) => e.branch === filters.branch);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      rows = rows.filter(
        (e) => e.asset.toLowerCase().includes(q) || e.model.toLowerCase().includes(q) || e.id.toLowerCase().includes(q),
      );
    }
    return rows;
  },

  /** GET /equipment/:id (see endpoints.equipment.detail) */
  async get(id: string): Promise<Equipment | undefined> {
    try {
      const res = await api.get<{ data: any }>(endpoints.equipment.detail(id));
      if (res && res.data) {
        return mapBackendToEquipment(res.data);
      }
    } catch (err) {
      console.warn(`Falling back to local equipment store for id ${id}:`, err);
    }
    return store.find((e) => e.id === id || e.asset === id);
  },

  /** POST /equipment (see endpoints.equipment.create) */
  async create(input: {
    asset: string;
    model: string;
    category: string;
    branch: string;
    branchId?: string;
    assignee: string;
  }): Promise<Equipment> {
    try {
      const res = await api.post<{ data: any }>(endpoints.equipment.create, {
        assetCode: input.asset,
        model: input.model,
        category: input.category,
        branch: input.branch,
        siteId: input.branchId, // send siteId specifically to backend
        assignee: input.assignee,
      });
      if (res && res.data) {
        const created = mapBackendToEquipment(res.data);
        store = [created, ...store];
        return created;
      }
    } catch (err) {
      console.warn("Backend equipment creation failed, creating locally:", err);
    }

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
    return record;
  },

  /** GET /equipment-categories (see endpoints.equipment.categories) */
  async categories(): Promise<string[]> {
    try {
      const res = await api.get<{ data: Array<{ id: string; name: string }> }>(endpoints.equipment.categories);
      if (res && Array.isArray(res.data)) {
        return res.data.map((c) => c.name);
      }
    } catch (err) {
      console.warn("Failed to fetch equipment categories, using defaults:", err);
    }
    return ["Forklift", "Generator", "Crane", "Warehouse", "Manufacturing", "AGV"];
  },

  endpointsContract: endpoints.equipment,
  
  /** Clear local in-memory cache */
  clearCache() {
    store = [];
  },
};

