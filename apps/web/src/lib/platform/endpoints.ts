/**
 * REST endpoint registry — Architecture V3 · Volume 4.
 * Single source of truth for every backend route the frontend will consume.
 * Handlers are not implemented yet; the shapes below are the integration
 * contract for the NestJS backend team (apps/api) — see
 * docs/architecture/BACKEND_ARCHITECTURE_V3.md for the framework decision.
 */

export const endpoints = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    otp: "/auth/otp/verify",
    me: "/auth/me",
  },
  companies: {
    list: "/companies",
    detail: (id: string) => `/companies/${id}`,
    sites: (id: string) => `/companies/${id}/sites`,
  },
  users: {
    list: "/users",
    detail: (id: string) => `/users/${id}`,
    roles: "/roles",
    permissions: "/permissions",
  },
  equipment: {
    list: "/equipment",
    create: "/equipment",
    detail: (id: string) => `/equipment/${id}`,
    categories: "/equipment-categories",
  },
  passport: {
    byEquipment: (equipmentId: string) => `/passport/${equipmentId}`,
    documents: (equipmentId: string) => `/passport/${equipmentId}/documents`,
    inspections: (equipmentId: string) => `/passport/${equipmentId}/inspections`,
    timeline: (equipmentId: string) => `/passport/${equipmentId}/timeline`,
  },
  identity: {
    resolveQr: (code: string) => `/identity/qr/${code}`,
    resolveRfid: (uid: string) => `/identity/rfid/${uid}`,
    resolveNfc: (uid: string) => `/identity/nfc/${uid}`,
  },
  devices: {
    list: "/devices",
    detail: (id: string) => `/devices/${id}`,
    types: "/device-types",
    status: (id: string) => `/devices/${id}/status`,
  },
  telemetry: {
    live: "/telemetry/live",
    history: (equipmentId: string) => `/telemetry/${equipmentId}/history`,
    sensors: (deviceId: string) => `/telemetry/${deviceId}/sensors`,
  },
  maintenance: {
    plans: "/maintenance/plans",
    logs: "/maintenance/logs",
    schedule: "/maintenance/schedule",
  },
  workOrders: {
    list: "/work-orders",
    create: "/work-orders",
    detail: (id: string) => `/work-orders/${id}`,
    assign: (id: string) => `/work-orders/${id}/assign`,
  },
  inspections: {
    list: "/inspections",
    detail: (id: string) => `/inspections/${id}`,
  },
  analytics: {
    dashboard: "/analytics/dashboard",
    availability: "/analytics/availability",
    cost: "/analytics/cost",
    predictive: "/analytics/predictive",
  },
  reports: {
    list: "/reports",
    generate: "/reports/generate",
    export: (id: string) => `/reports/${id}/export`,
  },
  notifications: {
    list: "/notifications",
    markRead: (id: string) => `/notifications/${id}/read`,
  },
  simulation: {
    start: "/simulation/start",
    stop: "/simulation/stop",
    scenario: "/simulation/scenario",
    devices: "/simulation/devices",
  },
  audit: {
    activity: "/activity-logs",
    audit: "/audit-logs",
  },
} as const;
