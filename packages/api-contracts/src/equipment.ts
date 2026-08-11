/**
 * DRAFT contracts for the Equipment endpoints in
 * docs/architecture/API_SPECIFICATION_V3.md ("Equipment"). Not consumed
 * by apps/web or apps/api yet — see this package's README.md.
 */
import type { EquipmentStatus, EquipmentHealth } from "@vexsul/shared";

export type EquipmentListQuery = {
  status?: EquipmentStatus;
  branch?: string;
  search?: string;
  page?: number;
  pageSize?: number;
};

export type EquipmentDto = {
  id: string;
  assetCode: string;
  serialNumber: string;
  manufacturer: string;
  model: string;
  categoryId: string;
  operationalStatus: EquipmentStatus;
  healthStatus: EquipmentHealth;
  runtimeHours: number;
  currentLocation: string;
};

export type CreateEquipmentRequest = {
  assetCode: string;
  serialNumber: string;
  manufacturer: string;
  model: string;
  categoryId: string;
  branchId: string;
};
