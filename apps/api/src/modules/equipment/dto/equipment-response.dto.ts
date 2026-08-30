export interface EquipmentCategoryResponse {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  createdAt: Date | string;
}

export interface EquipmentResponse {
  id: string;
  companyId: string | null;
  siteId: string | null;
  categoryId: string;
  assetCode: string;
  serialNumber: string;
  manufacturer: string;
  model: string;
  manufactureYear: number | null;
  purchaseDate: Date | string | null;
  installationDate: Date | string | null;
  warrantyExpiry: Date | string | null;
  currentLocation: string | null;
  operationalStatus: string;
  healthStatus: string;
  runtimeHours: number;
  batteryLevel: number | null;
  fuelLevel: number | null;
  imageUrl: string | null;
  notes: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  category?: EquipmentCategoryResponse;
  site?: { id: string; name: string; code: string } | null;
  passport?: {
    id: string;
    passportNumber: string;
    digitalIdentity: string | null;
    lifecycleStage: string | null;
    maintenanceScore: number | null;
    complianceStatus: string | null;
    inspectionStatus: string | null;
  } | null;
  devices?: Array<{
    id: string;
    deviceName: string;
    deviceCode: string;
    status: string;
    batteryLevel: number | null;
    lastSeen: Date | string | null;
  }>;
}
