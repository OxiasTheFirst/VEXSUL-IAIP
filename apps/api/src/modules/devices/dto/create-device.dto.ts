export class CreateDeviceDto {
  deviceName!: string;
  deviceCode?: string; // Will generate if not provided
  deviceTypeId!: string;
  companyId?: string;
  siteId?: string;
  equipmentId?: string;
  macAddress?: string;
  firmwareVersion?: string;
  hardwareVersion?: string;
  status?: "online" | "offline" | "sleeping" | "maintenance";
}
