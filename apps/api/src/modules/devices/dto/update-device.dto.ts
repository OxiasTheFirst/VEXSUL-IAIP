export class UpdateDeviceDto {
  deviceName?: string;
  deviceTypeId?: string;
  equipmentId?: string;
  macAddress?: string;
  firmwareVersion?: string;
  hardwareVersion?: string;
  status?: "online" | "offline" | "sleeping" | "maintenance";
}
