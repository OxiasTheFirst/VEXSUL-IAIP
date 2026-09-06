import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";

@Injectable()
export class MaintenanceService {
  constructor(private prisma: PrismaService) {}

  async findPlans(tenantCompanyId?: string) {
    const db = this.prisma.client as any;
    if (!db.maintenancePlan) return { data: [], meta: { total: 0 } };

    const items = await db.maintenancePlan.findMany({
      where: tenantCompanyId ? { companyId: tenantCompanyId } : {},
      orderBy: { createdAt: "desc" },
    });

    return {
      data: items,
      meta: { total: items.length },
    };
  }

  async findLogs(tenantCompanyId?: string) {
    const db = this.prisma.client as any;
    if (!db.maintenanceLog) return { data: [], meta: { total: 0 } };

    const items = await db.maintenanceLog.findMany({
      where: tenantCompanyId ? { companyId: tenantCompanyId } : {},
      orderBy: { createdAt: "desc" },
      include: {
        equipment: {
          select: { id: true, assetCode: true, model: true },
        },
        technician: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
    });

    return {
      data: items,
      meta: { total: items.length },
    };
  }

  async findSchedule(tenantCompanyId?: string) {
    const db = this.prisma.client as any;
    if (!db.workOrder) return { data: [], meta: { total: 0 } };

    // Schedule might refer to upcoming work orders or maintenance plans
    const upcomingWorkOrders = await db.workOrder.findMany({
      where: {
        ...(tenantCompanyId ? { companyId: tenantCompanyId } : {}),
        scheduledDate: { not: null },
        status: { in: ["draft", "pending", "assigned", "in_progress"] },
      },
      orderBy: { scheduledDate: "asc" },
      include: {
        equipment: {
          select: { id: true, assetCode: true, model: true },
        },
      },
    });

    return {
      data: upcomingWorkOrders,
      meta: { total: upcomingWorkOrders.length },
    };
  }

  async createSchedule(
    dto: { equipmentId: string; scheduledDate: string; priority: string; title: string },
    tenantCompanyId?: string
  ) {
    if (!tenantCompanyId) {
      throw new Error("Company ID is required to schedule maintenance");
    }

    const db = this.prisma.client as any;
    if (!db.workOrder) throw new Error("Database client not ready for work orders");

    const count = await db.workOrder.count({
      where: { companyId: tenantCompanyId },
    });
    const workOrderNumber = `WO-${new Date().getFullYear()}-${String(count + 1).padStart(5, "0")}`;

    const workOrder = await db.workOrder.create({
      data: {
        companyId: tenantCompanyId,
        workOrderNumber,
        title: dto.title,
        equipmentId: dto.equipmentId,
        priority: dto.priority as any,
        scheduledDate: new Date(dto.scheduledDate),
        status: "pending",
      },
    });

    return workOrder;
  }
}
