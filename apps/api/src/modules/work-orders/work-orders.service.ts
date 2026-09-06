import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";
import { CreateWorkOrderDto } from "./dto/create-work-order.dto";
import { QueryWorkOrderDto } from "./dto/query-work-order.dto";

@Injectable()
export class WorkOrdersService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryWorkOrderDto, tenantCompanyId?: string) {
    const where: any = {};
    if (tenantCompanyId) {
      where.companyId = tenantCompanyId;
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.priority) {
      where.priority = query.priority;
    }
    if (query.equipmentId) {
      where.equipmentId = query.equipmentId;
    }

    const db = this.prisma.client as any;
    if (!db.workOrder) {
      return { data: [], meta: { total: 0 } };
    }

    const items = await db.workOrder.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        equipment: {
          select: { id: true, assetCode: true, model: true },
        },
        assignedUser: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
    });

    return {
      data: items,
      meta: { total: items.length },
    };
  }

  async findById(id: string, tenantCompanyId?: string) {
    const db = this.prisma.client as any;
    if (!db.workOrder) {
      throw new NotFoundException(`WorkOrder with ID ${id} not found`);
    }

    const item = await db.workOrder.findFirst({
      where: {
        id,
        ...(tenantCompanyId ? { companyId: tenantCompanyId } : {}),
      },
      include: {
        equipment: {
          select: { id: true, assetCode: true, model: true },
        },
        assignedUser: {
          select: { id: true, firstName: true, lastName: true },
        },
        maintenanceLogs: true,
      },
    });

    if (!item) {
      throw new NotFoundException(`WorkOrder with ID ${id} not found`);
    }

    return item;
  }

  async create(dto: CreateWorkOrderDto, tenantCompanyId?: string) {
    if (!tenantCompanyId) {
      throw new Error("Company ID is required to create a WorkOrder");
    }

    const db = this.prisma.client as any;
    if (!db.workOrder) {
      throw new Error("Database client not ready for work orders");
    }

    // Generate a sequence-like number for the work order. In a real system, you'd use a sequence or more robust logic.
    const count = await db.workOrder.count({
      where: { companyId: tenantCompanyId },
    });
    const workOrderNumber = `WO-${new Date().getFullYear()}-${String(count + 1).padStart(5, "0")}`;

    const workOrder = await db.workOrder.create({
      data: {
        companyId: tenantCompanyId,
        workOrderNumber,
        title: dto.title,
        description: dto.description,
        equipmentId: dto.equipmentId,
        assignedTo: dto.assigneeId,
        priority: dto.priority,
        scheduledDate: dto.scheduledDate ? new Date(dto.scheduledDate) : null,
        status: dto.assigneeId ? "assigned" : "pending",
      },
    });

    return workOrder;
  }

  async assign(id: string, assigneeId: string, tenantCompanyId?: string) {
    const item = await this.findById(id, tenantCompanyId);

    const db = this.prisma.client as any;
    if (!db.workOrder) {
      throw new NotFoundException(`WorkOrder not found`);
    }

    const updated = await db.workOrder.update({
      where: { id: item.id },
      data: {
        assignedTo: assigneeId,
        status: "assigned", // automatically transition to assigned
      },
      include: {
        equipment: {
          select: { id: true, assetCode: true, model: true },
        },
        assignedUser: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
    });

    return updated;
  }

  async close(id: string, tenantCompanyId?: string) {
    const item = await this.findById(id, tenantCompanyId);

    const db = this.prisma.client as any;
    if (!db.workOrder) {
      throw new NotFoundException(`WorkOrder not found`);
    }

    const updated = await db.workOrder.update({
      where: { id: item.id },
      data: {
        status: "completed",
        completedAt: new Date(),
      },
    });

    return updated;
  }
}
