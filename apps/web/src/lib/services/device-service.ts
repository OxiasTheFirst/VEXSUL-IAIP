import { api } from "@/lib/platform/http";
import { endpoints } from "@/lib/platform/endpoints";

export interface DeviceType {
  id: string;
  name: string;
  protocol: string;
  description?: string;
}

export interface Device {
  id: string;
  deviceName: string;
  deviceCode: string;
  status: "online" | "offline" | "sleeping" | "maintenance" | string;
  batteryLevel?: number;
  signalStrength?: number;
  lastSeen?: string;
  macAddress?: string;
  firmwareVersion?: string;
  hardwareVersion?: string;
  deviceType?: DeviceType;
  equipment?: {
    id: string;
    assetCode: string;
    model: string;
  } | null;
  createdAt: string;
}

let store: Device[] = [
  {
    id: "dvc-001",
    deviceName: "Temp Sensor Alpha",
    deviceCode: "DVC-39A4B2",
    status: "online",
    batteryLevel: 92,
    signalStrength: -65,
    lastSeen: new Date().toISOString(),
    macAddress: "00:1A:2B:3C:4D:5E",
    firmwareVersion: "2.1.4",
    deviceType: { id: "dt-1", name: "Environmental Sensor", protocol: "wifi", description: "Temperature, Humidity, Air Quality" },
    equipment: { id: "EQ-04021", assetCode: "FLK-04021", model: "Toyota 8FGCU25" },
    createdAt: new Date().toISOString(),
  },
  {
    id: "dvc-002",
    deviceName: "Vibration Monitor X1",
    deviceCode: "DVC-8F7C6D",
    status: "offline",
    batteryLevel: 15,
    signalStrength: -90,
    lastSeen: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    macAddress: "00:1A:2B:3C:4D:5F",
    firmwareVersion: "1.0.2",
    deviceType: { id: "dt-2", name: "Vibration Monitor", protocol: "lora", description: "Motor and pump vibration analysis" },
    equipment: { id: "EQ-04028", assetCode: "MFG-88014", model: "Siemens SIMOTICS-XP" },
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  }
];

export const deviceService = {
  /** GET /devices */
  async list(filters?: {
    status?: string;
    typeId?: string;
    equipmentId?: string;
    search?: string;
  }): Promise<Device[]> {
    try {
      const query: Record<string, string | undefined> = {};
      if (filters?.status && filters.status !== "All") query.status = filters.status;
      if (filters?.typeId && filters.typeId !== "All") query.typeId = filters.typeId;
      if (filters?.equipmentId) query.equipmentId = filters.equipmentId;
      if (filters?.search) query.search = filters.search;

      const res = await api.get<{ data: any[]; meta?: any }>(endpoints.devices.list, { query });
      if (res && Array.isArray(res.data)) {
        return res.data;
      }
    } catch (err) {
      console.warn("Falling back to local device store:", err);
    }

    let rows = store;
    if (filters?.status && filters.status !== "All") rows = rows.filter((e) => e.status === filters.status);
    if (filters?.typeId && filters.typeId !== "All") rows = rows.filter((e) => e.deviceType?.id === filters.typeId);
    if (filters?.equipmentId) rows = rows.filter((e) => e.equipment?.id === filters.equipmentId);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      rows = rows.filter(
        (e) => e.deviceName.toLowerCase().includes(q) || e.deviceCode.toLowerCase().includes(q),
      );
    }
    return rows;
  },

  /** GET /devices/:id */
  async get(id: string): Promise<Device | undefined> {
    try {
      const res = await api.get<{ data: any }>(endpoints.devices.detail(id));
      if (res && res.data) {
        return res.data;
      }
    } catch (err) {
      console.warn(`Falling back to local device store for id ${id}:`, err);
    }
    return store.find((e) => e.id === id || e.deviceCode === id);
  },

  /** POST /devices */
  async create(input: {
    deviceName: string;
    deviceTypeId: string;
    siteId?: string;
    equipmentId?: string;
    macAddress?: string;
  }): Promise<Device> {
    try {
      const res = await api.post<{ data: any }>(endpoints.devices.list, input);
      if (res && res.data) {
        const created = res.data;
        store = [created, ...store];
        return created;
      }
    } catch (err) {
      console.warn("Backend device creation failed, creating locally:", err);
    }

    const id = `dvc-mock-${Date.now()}`;
    const record: Device = {
      id,
      deviceName: input.deviceName,
      deviceCode: `DVC-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      status: "online",
      macAddress: input.macAddress,
      createdAt: new Date().toISOString(),
    };
    store = [record, ...store];
    return record;
  },

  /** GET /device-types */
  async types(): Promise<DeviceType[]> {
    try {
      const res = await api.get<{ data: DeviceType[] }>(endpoints.devices.types);
      if (res && Array.isArray(res.data)) {
        return res.data;
      }
    } catch (err) {
      console.warn("Failed to fetch device types, using defaults:", err);
    }
    return [
      { id: "dt-1", name: "Environmental Sensor", protocol: "wifi", description: "Temperature, Humidity, Air Quality" },
      { id: "dt-2", name: "Vibration Monitor", protocol: "lora", description: "Motor and pump vibration analysis" },
      { id: "dt-3", name: "GPS Tracker", protocol: "lora", description: "Asset location tracking" },
      { id: "dt-4", name: "RFID Gateway", protocol: "ethernet", description: "Access control and tool tracking" },
      { id: "dt-5", name: "Power Meter", protocol: "zigbee", description: "Voltage, current, and energy consumption" },
    ];
  },
};
