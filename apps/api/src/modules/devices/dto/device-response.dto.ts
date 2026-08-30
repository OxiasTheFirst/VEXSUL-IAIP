export class DeviceTypeResponse {
  id!: string;
  name!: string;
  protocol!: string;
  description?: string | null;
}

export class DeviceResponse {
  id!: string;
  companyId!: string;
  siteId?: string | null;
  equipmentId?: string | null;
  deviceTypeId!: string;
  deviceName!: string;
  deviceCode!: string;
  macAddress?: string | null;
  firmwareVersion?: string | null;
  hardwareVersion?: string | null;
  status!: string;
  batteryLevel?: number | null;
  signalStrength?: number | null;
  lastSeen?: Date | null;
  createdAt!: Date;
  updatedAt!: Date;

  deviceType?: DeviceTypeResponse;
  equipment?: {
    id: string;
    assetCode: string;
    model: string;
  } | null;
}
