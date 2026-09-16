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

  async findAll(
    query: QueryEquipmentDto,
    companyId?: string,
  ): Promise<{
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

      if (companyId) {
        where.companyId = companyId;
      }

      if (query.status && query.status !== "All") {
        // Map friendly status to EquipmentStatus enum if needed
        const statusMap: Record<string, string> = {
          operational: "active",
          active: "active",
          maintenance: "maintenance",
          offline: "offline",
          idle: "idle",
          retired: "retired",
        };
        where.operationalStatus = statusMap[query.status.toLowerCase()] || query.status;
      }

      const siteFilter = query.siteId || query.branch;
      if (siteFilter && siteFilter !== "All") {
        where.OR = [
          { siteId: siteFilter },
          { site: { name: { contains: siteFilter, mode: "insensitive" } } },
          { currentLocation: { contains: siteFilter, mode: "insensitive" } },
        ];
      }

      if (query.categoryId && query.categoryId !== "All") {
        where.OR = [
          { categoryId: query.categoryId },
          { category: { name: { contains: query.categoryId, mode: "insensitive" } } },
        ];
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

  async findById(id: string, companyId?: string): Promise<EquipmentResponse> {
    if (!id || typeof id !== "string") {
      throw new BadRequestException("Invalid equipment ID");
    }

    try {
      const db = this.prisma.client as any;
      if (!db.equipment) {
        throw new NotFoundException(`Equipment with ID '${id}' not found`);
      }

      const where: Record<string, unknown> = {
        deletedAt: null,
        OR: [{ id }, { assetCode: id }],
      };
      if (companyId) {
        where.companyId = companyId;
      }

      const item = await db.equipment.findFirst({
        where,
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

  async create(dto: CreateEquipmentDto, companyId?: string): Promise<EquipmentResponse> {
    const assetCode = dto.assetCode || dto.asset;
    const model = dto.model;
    const categoryInput = dto.categoryId || dto.category;

    if (!assetCode || !model) {
      throw new BadRequestException("Missing required fields: assetCode and model are required");
    }

    const targetCompanyId = companyId || dto.companyId;
    const siteId = dto.siteId || dto.branchId;
    const manufacturer = dto.manufacturer || "VEXSUL Industrial";
    const serialNumber = dto.serialNumber || `VX-SN-${Date.now().toString().slice(-6)}`;
    const currentLocation = dto.currentLocation || dto.branch;
    const notes = dto.notes || (dto.assignee ? `Assigned to ${dto.assignee}` : undefined);

    try {
      const db = this.prisma.client as any;
      if (!db.equipment) {
        throw new InternalServerErrorException("Database client not available for equipment creation");
      }

      // Resolve category either by UUID or by Name
      let resolvedCategory: any = null;
      if (categoryInput && db.equipmentCategory) {
        resolvedCategory = await db.equipmentCategory.findFirst({
          where: {
            OR: [{ id: categoryInput }, { name: { equals: categoryInput, mode: "insensitive" } }],
          },
        });

        if (!resolvedCategory) {
          resolvedCategory = await db.equipmentCategory.create({
            data: {
              name: categoryInput,
              description: `${categoryInput} equipment assets`,
            },
          });
        }
      }

      if (!resolvedCategory) {
        // Fallback default category
        resolvedCategory = await db.equipmentCategory.findFirst({
          orderBy: { name: "asc" },
        });
        if (!resolvedCategory) {
          resolvedCategory = await db.equipmentCategory.create({
            data: {
              name: "General Industrial",
              description: "General equipment category",
            },
          });
        }
      }

      if (siteId) {
        const site = await db.site.findUnique({ where: { id: siteId } });
        if (!site) {
          throw new BadRequestException("Invalid site ID");
        }
        if (site.companyId !== targetCompanyId) {
          throw new BadRequestException("Site does not belong to the active company");
        }
      }

      // Check uniqueness of asset code
      const existing = await db.equipment.findFirst({
        where: {
          OR: [{ assetCode }, { serialNumber }],
        },
      });
      if (existing) {
        if (existing.assetCode === assetCode) {
          throw new BadRequestException(`Asset code '${assetCode}' is already registered`);
        }
      }

      const created = await db.equipment.create({
        data: {
          assetCode,
          serialNumber,
          manufacturer,
          model,
          categoryId: resolvedCategory.id,
          companyId: targetCompanyId,
          siteId,
          manufactureYear: dto.manufactureYear || new Date().getFullYear(),
          purchaseDate: dto.purchaseDate ? new Date(dto.purchaseDate) : undefined,
          installationDate: dto.installationDate ? new Date(dto.installationDate) : undefined,
          warrantyExpiry: dto.warrantyExpiry ? new Date(dto.warrantyExpiry) : undefined,
          currentLocation,
          notes,
          imageUrl: dto.imageUrl,
          operationalStatus: "active",
          healthStatus: "good",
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

      let categories = await db.equipmentCategory.findMany({
        orderBy: { name: "asc" },
      });

      if (categories.length === 0) {
        // Seed default industrial categories
        const defaultCats = [
          { name: "Forklift", description: "Material handling and lift trucks", icon: "forklift", color: "#3B82F6" },
          { name: "Generator", description: "Diesel and power generation assets", icon: "zap", color: "#F59E0B" },
          { name: "Crane", description: "Overhead and mobile cranes", icon: "crane", color: "#EC4899" },
          { name: "Warehouse", description: "Storage and distribution equipment", icon: "warehouse", color: "#10B981" },
          { name: "Manufacturing", description: "Assembly line and processing machinery", icon: "cpu", color: "#8B5CF6" },
          { name: "AGV", description: "Automated guided vehicles", icon: "bot", color: "#06B6D4" },
        ];

        for (const cat of defaultCats) {
          await db.equipmentCategory.upsert({
            where: { name: cat.name },
            create: cat,
            update: {},
          });
        }

        categories = await db.equipmentCategory.findMany({
          orderBy: { name: "asc" },
        });
      }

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
