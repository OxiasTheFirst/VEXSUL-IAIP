import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";
import { CreateDeviceDto } from "./dto/create-device.dto";
import { UpdateDeviceDto } from "./dto/update-device.dto";
import { QueryDeviceDto } from "./dto/query-device.dto";
import { DeviceResponse, DeviceTypeResponse } from "./dto/device-response.dto";
import { randomUUID } from "crypto";

@Injectable()
export class DevicesService {
  private readonly logger = new Logger(DevicesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    query: QueryDeviceDto,
    companyId?: string,
  ): Promise<{
    data: DeviceResponse[];
    meta: { page: number; pageSize: number; total: number };
  }> {
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));
    const skip = (page - 1) * pageSize;

    try {
      const db = this.prisma.client as any;
      if (!db.device) {
        return { data: [], meta: { page, pageSize, total: 0 } };
      }

      const where: Record<string, unknown> = {};

      if (companyId) {
        where.companyId = companyId;
      }

      if (query.status && query.status !== "All") {
        where.status = query.status.toLowerCase();
      }

      if (query.typeId && query.typeId !== "All") {
        where.deviceTypeId = query.typeId;
      }

      if (query.equipmentId) {
        where.equipmentId = query.equipmentId;
      }

      if (query.search) {
        const term = query.search.trim();
        where.OR = [
          { deviceName: { contains: term, mode: "insensitive" } },
          { deviceCode: { contains: term, mode: "insensitive" } },
          { macAddress: { contains: term, mode: "insensitive" } },
        ];
      }

      const [total, items] = await Promise.all([
        db.device.count({ where }),
        db.device.findMany({
          where,
          skip,
          take: pageSize,
          orderBy: { createdAt: "desc" },
          include: {
            deviceType: true,
            equipment: {
              select: { id: true, assetCode: true, model: true },
            },
          },
        }),
      ]);

      return {
        data: items.map((item: any) => this.mapDevice(item)),
        meta: { page, pageSize, total },
      };
    } catch (error) {
      this.logger.error("Error retrieving devices list", error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to query devices list from database");
    }
  }

  async findById(id: string, companyId?: string): Promise<DeviceResponse> {
    if (!id || typeof id !== "string") {
      throw new BadRequestException("Invalid device ID");
    }

    try {
      const db = this.prisma.client as any;
      if (!db.device) {
        throw new NotFoundException(`Device with ID '${id}' not found`);
      }

      const where: Record<string, unknown> = {
        OR: [{ id }, { deviceCode: id }],
      };
      if (companyId) {
        where.companyId = companyId;
      }

      const item = await db.device.findFirst({
        where,
        include: {
          deviceType: true,
          equipment: {
            select: { id: true, assetCode: true, model: true },
          },
        },
      });

      if (!item) {
        throw new NotFoundException(`Device with ID '${id}' not found`);
      }

      return this.mapDevice(item);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(`Error retrieving device ${id}`, error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to retrieve device record");
    }
  }

  async getStatus(id: string, companyId?: string): Promise<any> {
    const device = await this.findById(id, companyId);
    return {
      status: device.status,
      batteryLevel: device.batteryLevel,
      signalStrength: device.signalStrength,
      lastSeen: device.lastSeen,
    };
  }

  async create(dto: CreateDeviceDto, companyId?: string): Promise<DeviceResponse> {
    const targetCompanyId = companyId || dto.companyId;
    if (!targetCompanyId) {
      throw new BadRequestException("Company ID is required to register a device");
    }

    try {
      const db = this.prisma.client as any;
      if (!db.device) {
        throw new InternalServerErrorException("Database client not available for device creation");
      }

      // Verify device type
      const deviceType = await db.deviceType.findUnique({
        where: { id: dto.deviceTypeId },
      });
      if (!deviceType) {
        throw new BadRequestException(`Invalid device type ID: ${dto.deviceTypeId}`);
      }

      // Check equipment if provided
      if (dto.equipmentId) {
        const equipment = await db.equipment.findFirst({
          where: { id: dto.equipmentId, companyId: targetCompanyId },
        });
        if (!equipment) {
          throw new BadRequestException(`Equipment with ID ${dto.equipmentId} not found in this company`);
        }
      }

      if (dto.siteId) {
        const site = await db.site.findUnique({ where: { id: dto.siteId } });
        if (!site) {
          throw new BadRequestException("Invalid site ID");
        }
        if (site.companyId !== targetCompanyId) {
          throw new BadRequestException("Site does not belong to the active company");
        }
      }

      const deviceCode = dto.deviceCode || `DVC-${randomUUID().slice(0, 8).toUpperCase()}`;

      // Check uniqueness of device code
      const existing = await db.device.findUnique({
        where: { deviceCode },
      });
      if (existing) {
        throw new BadRequestException(`Device code '${deviceCode}' is already registered`);
      }

      const created = await db.device.create({
        data: {
          companyId: targetCompanyId,
          siteId: dto.siteId,
          equipmentId: dto.equipmentId,
          deviceTypeId: dto.deviceTypeId,
          deviceName: dto.deviceName,
          deviceCode,
          macAddress: dto.macAddress,
          firmwareVersion: dto.firmwareVersion,
          hardwareVersion: dto.hardwareVersion,
          status: dto.status || "online",
        },
        include: {
          deviceType: true,
          equipment: {
            select: { id: true, assetCode: true, model: true },
          },
        },
      });

      return this.mapDevice(created);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error("Error creating device", error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to register device");
    }
  }

  async update(id: string, dto: UpdateDeviceDto, companyId?: string): Promise<DeviceResponse> {
    // First verify it exists and is owned by the company
    await this.findById(id, companyId);

    try {
      const db = this.prisma.client as any;

      if (dto.equipmentId) {
        const equipment = await db.equipment.findFirst({
          where: { id: dto.equipmentId, companyId },
        });
        if (!equipment) {
          throw new BadRequestException(`Equipment with ID ${dto.equipmentId} not found in this company`);
        }
      }

      const updated = await db.device.update({
        where: { id },
        data: {
          deviceName: dto.deviceName,
          deviceTypeId: dto.deviceTypeId,
          equipmentId: dto.equipmentId,
          macAddress: dto.macAddress,
          firmwareVersion: dto.firmwareVersion,
          hardwareVersion: dto.hardwareVersion,
          status: dto.status,
        },
        include: {
          deviceType: true,
          equipment: {
            select: { id: true, assetCode: true, model: true },
          },
        },
      });

      return this.mapDevice(updated);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error("Error updating device", error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to update device");
    }
  }

  async findTypes(): Promise<DeviceTypeResponse[]> {
    try {
      const db = this.prisma.client as any;
      if (!db.deviceType) {
        return [];
      }

      let types = await db.deviceType.findMany({
        orderBy: { name: "asc" },
      });

      if (types.length === 0) {
        // Seed some default device types according to IoT Architecture V3
        const defaultTypes = [
          { name: "Environmental Sensor", protocol: "wifi", description: "Temperature, Humidity, Air Quality" },
          { name: "Vibration Monitor", protocol: "lora", description: "Motor and pump vibration analysis" },
          { name: "GPS Tracker", protocol: "lora", description: "Asset location tracking" },
          { name: "RFID Gateway", protocol: "ethernet", description: "Access control and tool tracking" },
          { name: "Power Meter", protocol: "zigbee", description: "Voltage, current, and energy consumption" },
        ];

        for (const type of defaultTypes) {
          await db.deviceType.create({
            data: type,
          });
        }

        types = await db.deviceType.findMany({
          orderBy: { name: "asc" },
        });
      }

      return types.map((t: any) => ({
        id: t.id,
        name: t.name,
        protocol: t.protocol,
        description: t.description,
      }));
    } catch (error) {
      this.logger.error("Error retrieving device types", error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to retrieve device types");
    }
  }

  private mapDevice(item: any): DeviceResponse {
    return {
      id: item.id,
      companyId: item.companyId,
      siteId: item.siteId,
      equipmentId: item.equipmentId,
      deviceTypeId: item.deviceTypeId,
      deviceName: item.deviceName,
      deviceCode: item.deviceCode,
      macAddress: item.macAddress,
      firmwareVersion: item.firmwareVersion,
      hardwareVersion: item.hardwareVersion,
      status: item.status,
      batteryLevel: item.batteryLevel ? Number(item.batteryLevel) : null,
      signalStrength: item.signalStrength ? Number(item.signalStrength) : null,
      lastSeen: item.lastSeen,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      deviceType: item.deviceType
        ? {
            id: item.deviceType.id,
            name: item.deviceType.name,
            protocol: item.deviceType.protocol,
            description: item.deviceType.description,
          }
        : undefined,
      equipment: item.equipment
        ? {
            id: item.equipment.id,
            assetCode: item.equipment.assetCode,
            model: item.equipment.model,
          }
        : null,
    };
  }
}
