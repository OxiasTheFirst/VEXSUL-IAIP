import { api } from "@/lib/platform/http";
import { endpoints } from "@/lib/platform/endpoints";
import { type EquipmentStatus } from "@/lib/types";
const equipment = [
  { id: "EQ-04021", asset: "FLK-04021", model: "Toyota 8FGCU25", category: "Forklift", branch: "Apapa DC-1", status: "operational" as EquipmentStatus, health: 96, hours: 4812, assignee: "Adebayo Ogunleye", lastService: "2026-06-11" },
  { id: "EQ-04022", asset: "FLK-04022", model: "Hyster H2.5FT", category: "Forklift", branch: "Apapa DC-1", status: "maintenance" as EquipmentStatus, health: 62, hours: 7245, assignee: "Chioma Nwosu", lastService: "2026-07-02" },
  { id: "EQ-04023", asset: "GEN-11002", model: "Caterpillar C15", category: "Generator", branch: "Onitsha Yard", status: "operational" as EquipmentStatus, health: 88, hours: 12004, assignee: "Ibrahim Musa", lastService: "2026-05-19" },
  { id: "EQ-04024", asset: "CRN-30014", model: "Liebherr LTM-1050", category: "Crane", branch: "Port Harcourt Terminal", status: "critical" as EquipmentStatus, health: 34, hours: 22115, assignee: "Esther Udo", lastService: "2026-04-08" },
  { id: "EQ-04025", asset: "FLK-04030", model: "Toyota 8FGCU30", category: "Forklift", branch: "Ikeja DC-2", status: "operational" as EquipmentStatus, health: 91, hours: 3205, assignee: "Chinedu Okafor", lastService: "2026-07-18" },
  { id: "EQ-04026", asset: "FLK-04031", model: "Crown FC 5250", category: "Forklift", branch: "Ikeja DC-2", status: "offline" as EquipmentStatus, health: 0, hours: 9112, assignee: "—", lastService: "2026-03-22" },
  { id: "EQ-04027", asset: "WHE-22011", model: "Dematic AGV-Pallet", category: "Warehouse AGV", branch: "Onitsha Yard", status: "operational" as EquipmentStatus, health: 82, hours: 1784, assignee: "Amina Bello", lastService: "2026-07-01" },
];

export type Equipment = (typeof equipment)[number];

let store: Equipment[] = [...equipment];
let sequence = store.length + 1;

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
    assignee: string;
  }): Promise<Equipment> {
    try {
      const res = await api.post<{ data: any }>(endpoints.equipment.create, {
        assetCode: input.asset,
        model: input.model,
        category: input.category,
        branch: input.branch,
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
};

