/**
 * Equipment/device status types — from the database architecture's
 * `equipment_status` / `equipment_health` / `device_status` enums.
 * See docs/architecture/DATABASE_ARCHITECTURE_V3.md §2.
 *
 * NOTE: apps/web/src/lib/mock-data.ts currently defines its own,
 * simpler `EquipmentStatus` ("operational" | "maintenance" | "offline"
 * | "critical") for the mock/demo layer — this is a documented,
 * flagged simplification (see DATABASE_ARCHITECTURE_V3.md §2), not yet
 * reconciled with the set below. apps/web does NOT import from this
 * package yet; that reconciliation is future work, tracked in
 * docs/DEVELOPMENT_STATE.md.
 */

export type EquipmentStatus = "active" | "idle" | "maintenance" | "offline" | "retired";

export type EquipmentHealth = "excellent" | "good" | "warning" | "critical";

export type DeviceStatus = "online" | "offline" | "sleeping" | "maintenance";

export type CommunicationProtocol = "wifi" | "ethernet" | "lora" | "zigbee" | "ble" | "mqtt";
