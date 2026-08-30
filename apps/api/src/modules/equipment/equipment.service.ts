import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";
import { CreateEquipmentDto } from "./dto/create-equipment.dto";
import { QueryEquipmentDto } from "./dto/query-equipment.dto";
import { EquipmentCategoryResponse, EquipmentResponse } from "./dto/equipment-response.dto";

@Injectable()
export class EquipmentService {
  private readonly logger = new Logger(EquipmentService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryEquipmentDto): Promise<{
    data: EquipmentResponse[];
    meta: { page: number; pageSize: number; total: number };
  }> {
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));
    const skip = (page - 1) * pageSize;

    try {
      const db = this.prisma.client as any;
      if (!db.equipment) {
        return { data: [], meta: { page, pageSize, total: 0 } };
      }

      const where: Record<string, unknown> = {
        deletedAt: null,
      };

      if (query.status) {
        where.operationalStatus = query.status;
      }

      const siteFilter = query.siteId || query.branch;
      if (siteFilter) {
        where.siteId = siteFilter;
      }

      if (query.categoryId) {
        where.categoryId = query.categoryId;
      }

      if (query.search) {
        const term = query.search.trim();
        where.OR = [
          { assetCode: { contains: term, mode: "insensitive" } },
          { serialNumber: { contains: term, mode: "insensitive" } },
          { manufacturer: { contains: term, mode: "insensitive" } },
          { model: { contains: term, mode: "insensitive" } },
        ];
      }

      const [total, items] = await Promise.all([
        db.equipment.count({ where }),
        db.equipment.findMany({
          where,
          skip,
          take: pageSize,
          orderBy: { createdAt: "desc" },
          include: {
            category: true,
            site: {
              select: { id: true, name: true, code: true },
            },
            passport: {
              select: {
                id: true,
                passportNumber: true,
                digitalIdentity: true,
                lifecycleStage: true,
                maintenanceScore: true,
                complianceStatus: true,
                inspectionStatus: true,
              },
            },
          },
        }),
      ]);

      const formatted = items.map((item: any) => this.mapEquipment(item));
      return {
        data: formatted,
        meta: { page, pageSize, total },
      };
    } catch (error) {
      this.logger.error("Error retrieving equipment list", error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to query equipment list from database");
    }
  }

  async findById(id: string): Promise<EquipmentResponse> {
    if (!id || typeof id !== "string") {
      throw new BadRequestException("Invalid equipment ID");
    }

    try {
      const db = this.prisma.client as any;
      if (!db.equipment) {
        throw new NotFoundException(`Equipment with ID '${id}' not found`);
      }

      const item = await db.equipment.findFirst({
        where: { id, deletedAt: null },
        include: {
          category: true,
          site: {
            select: { id: true, name: true, code: true },
          },
          passport: true,
          devices: {
            select: {
              id: true,
              deviceName: true,
              deviceCode: true,
              status: true,
              batteryLevel: true,
              lastSeen: true,
            },
          },
        },
      });

      if (!item) {
        throw new NotFoundException(`Equipment with ID '${id}' not found`);
      }

      return this.mapEquipment(item);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(`Error retrieving equipment ${id}`, error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to retrieve equipment record");
    }
  }

  async create(dto: CreateEquipmentDto): Promise<EquipmentResponse> {
    if (!dto.assetCode || !dto.serialNumber || !dto.manufacturer || !dto.model || !dto.categoryId) {
      throw new BadRequestException(
        "Missing required fields: assetCode, serialNumber, manufacturer, model, categoryId are required",
      );
    }

    const siteId = dto.siteId || dto.branchId;

    try {
      const db = this.prisma.client as any;
      if (!db.equipment) {
        throw new InternalServerErrorException("Database client not available for equipment creation");
      }

      // Check category exists
      if (db.equipmentCategory) {
        const categoryExists = await db.equipmentCategory.findUnique({
          where: { id: dto.categoryId },
        });
        if (!categoryExists) {
          throw new BadRequestException(`Equipment category with ID '${dto.categoryId}' does not exist`);
        }
      }

      // Check uniqueness of asset code and serial number
      const existing = await db.equipment.findFirst({
        where: {
          OR: [{ assetCode: dto.assetCode }, { serialNumber: dto.serialNumber }],
        },
      });
      if (existing) {
        if (existing.assetCode === dto.assetCode) {
          throw new BadRequestException(`Asset code '${dto.assetCode}' is already registered`);
        }
        if (existing.serialNumber === dto.serialNumber) {
          throw new BadRequestException(`Serial number '${dto.serialNumber}' is already registered`);
        }
      }

      const created = await db.equipment.create({
        data: {
          assetCode: dto.assetCode,
          serialNumber: dto.serialNumber,
          manufacturer: dto.manufacturer,
          model: dto.model,
          categoryId: dto.categoryId,
          companyId: dto.companyId,
          siteId,
          manufactureYear: dto.manufactureYear,
          purchaseDate: dto.purchaseDate ? new Date(dto.purchaseDate) : undefined,
          installationDate: dto.installationDate ? new Date(dto.installationDate) : undefined,
          warrantyExpiry: dto.warrantyExpiry ? new Date(dto.warrantyExpiry) : undefined,
          currentLocation: dto.currentLocation,
          notes: dto.notes,
          imageUrl: dto.imageUrl,
        },
        include: {
          category: true,
          site: {
            select: { id: true, name: true, code: true },
          },
        },
      });

      return this.mapEquipment(created);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error("Error creating equipment", error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to register equipment asset");
    }
  }

  async findCategories(): Promise<EquipmentCategoryResponse[]> {
    try {
      const db = this.prisma.client as any;
      if (!db.equipmentCategory) {
        return [];
      }

      const categories = await db.equipmentCategory.findMany({
        orderBy: { name: "asc" },
      });

      return categories.map((cat: any) => ({
        id: cat.id,
        name: cat.name,
        description: cat.description,
        icon: cat.icon,
        color: cat.color,
        createdAt: cat.createdAt,
      }));
    } catch (error) {
      this.logger.error("Error retrieving equipment categories", error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to retrieve equipment categories");
    }
  }

  private mapEquipment(item: any): EquipmentResponse {
    return {
      id: item.id,
      companyId: item.companyId,
      siteId: item.siteId,
      categoryId: item.categoryId,
      assetCode: item.assetCode,
      serialNumber: item.serialNumber,
      manufacturer: item.manufacturer,
      model: item.model,
      manufactureYear: item.manufactureYear,
      purchaseDate: item.purchaseDate,
      installationDate: item.installationDate,
      warrantyExpiry: item.warrantyExpiry,
      currentLocation: item.currentLocation,
      operationalStatus: item.operationalStatus,
      healthStatus: item.healthStatus,
      runtimeHours: Number(item.runtimeHours) || 0,
      batteryLevel: item.batteryLevel ? Number(item.batteryLevel) : null,
      fuelLevel: item.fuelLevel ? Number(item.fuelLevel) : null,
      imageUrl: item.imageUrl,
      notes: item.notes,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      category: item.category
        ? {
            id: item.category.id,
            name: item.category.name,
            description: item.category.description,
            icon: item.category.icon,
            color: item.category.color,
            createdAt: item.category.createdAt,
          }
        : undefined,
      site: item.site,
      passport: item.passport
        ? {
            id: item.passport.id,
            passportNumber: item.passport.passportNumber,
            digitalIdentity: item.passport.digitalIdentity,
            lifecycleStage: item.passport.lifecycleStage,
            maintenanceScore: item.passport.maintenanceScore ? Number(item.passport.maintenanceScore) : null,
            complianceStatus: item.passport.complianceStatus,
            inspectionStatus: item.passport.inspectionStatus,
          }
        : null,
      devices: item.devices?.map((d: any) => ({
        id: d.id,
        deviceName: d.deviceName,
        deviceCode: d.deviceCode,
        status: d.status,
        batteryLevel: d.batteryLevel ? Number(d.batteryLevel) : null,
        lastSeen: d.lastSeen,
      })),
    };
  }
}
