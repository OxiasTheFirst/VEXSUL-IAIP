import { api } from "@/lib/platform/http";
import { endpoints } from "@/lib/platform/endpoints";

export interface TelemetryReading {
  id: string;
  equipmentId: string;
  deviceId: string;
  recordedAt: string;
  battery?: number;
  voltage?: number;
  current?: number;
  vibration?: number;
  temperature?: number;
  humidity?: number;
  speed?: number;
  runtimeHours?: number;
  latitude?: number;
  longitude?: number;
  sensorReadings?: SensorReading[];
}

export interface SensorReading {
  id: string;
  telemetryId: string;
  sensorName: string;
  sensorType: string;
  sensorValue: number;
  sensorUnit?: string;
  thresholdMin?: number;
  thresholdMax?: number;
  alertTriggered: boolean;
  recordedAt: string;
}

export const telemetryService = {
  async getHistory(equipmentId: string, query?: { page?: number; pageSize?: number; startDate?: string; endDate?: string }) {
    try {
      const response = await api.get<{ data: TelemetryReading[]; meta: any }>(endpoints.telemetry.history(equipmentId), {
        query,
      });
      return response;
    } catch (err) {
      console.warn("[telemetryService] Failed to fetch history via API", err);
      return { data: [], meta: { page: 1, pageSize: 25, total: 0 } };
    }
  },

  async getSensors(deviceId: string, query?: { page?: number; pageSize?: number }) {
    try {
      const response = await api.get<{ data: SensorReading[]; meta: any }>(endpoints.telemetry.sensors(deviceId), {
        query,
      });
      return response;
    } catch (err) {
      console.warn("[telemetryService] Failed to fetch sensors via API", err);
      return { data: [], meta: { page: 1, pageSize: 25, total: 0 } };
    }
  },
};
