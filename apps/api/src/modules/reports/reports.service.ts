import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateReportDto, QueryReportsDto } from './dto/report.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(companyId: string, userId: string, dto: CreateReportDto) {
    const reportCode = `REP-${Date.now()}-${randomUUID().substring(0, 4)}`;

    const db = this.prisma.client as any;
    if (!db.report) return null;

    return db.report.create({
      data: {
        companyId,
        generatedBy: userId,
        reportCode,
        reportName: dto.reportName,
        reportType: dto.reportType as any,
        format: dto.format,
        description: dto.description,
      },
    });
  }

  async findAll(companyId: string, query: QueryReportsDto) {
    const where: any = { companyId };
    
    if (query.type) {
      where.reportType = query.type;
    }

    const db = this.prisma.client as any;
    if (!db.report) return [];

    return db.report.findMany({
      where,
      orderBy: { generatedAt: 'desc' },
      include: { creator: { select: { email: true, firstName: true, lastName: true } } }
    });
  }

  async generateAnalyticsSnapshot(companyId: string) {
    const db = this.prisma.client as any;
    if (!db.equipment || !db.workOrder || !db.alert || !db.analyticsSnapshot) {
      return {
        id: `empty-snapshot-${Date.now()}`,
        companyId,
        snapshotDate: new Date(),
        totalAssets: 0,
        activeAssets: 0,
        assetsUnderMaintenance: 0,
        completedWorkOrders: 0,
        openWorkOrders: 0,
        criticalAlerts: 0,
        uptimePercentage: 0,
        averageHealthScore: 0,
        monthlyCost: 0,
      };
    }

    // Generate an analytics snapshot by aggregating data
    const activeAssetsCount = await db.equipment.count({
      where: { companyId, operationalStatus: 'active' }
    });
    
    const totalAssetsCount = await db.equipment.count({
      where: { companyId }
    });

    const maintenanceAssetsCount = await db.equipment.count({
      where: { companyId, operationalStatus: 'maintenance' }
    });

    const openWorkOrders = await db.workOrder.count({
      where: { companyId, status: { in: ['pending', 'assigned', 'in_progress'] } }
    });

    const completedWorkOrders = await db.workOrder.count({
      where: { companyId, status: 'completed' }
    });

    const criticalAlerts = await db.alert.count({
      where: { companyId, status: 'active', priority: 'critical' }
    });

    // In the future, these would be calculated from real telemetry and ERP data.
    // For now, we return 0 rather than mock data.
    const uptimePercentage = 0;
    const averageHealthScore = 0;
    const monthlyCost = 0;
    
    return db.analyticsSnapshot.create({
      data: {
        companyId,
        snapshotDate: new Date(),
        totalAssets: totalAssetsCount,
        activeAssets: activeAssetsCount,
        assetsUnderMaintenance: maintenanceAssetsCount,
        completedWorkOrders,
        openWorkOrders,
        criticalAlerts,
        uptimePercentage,
        averageHealthScore,
        monthlyCost,
      }
    });
  }

  async getAnalyticsSnapshots(companyId: string) {
    const db = this.prisma.client as any;
    if (!db.analyticsSnapshot) return [];

    return db.analyticsSnapshot.findMany({
      where: { companyId },
      orderBy: { snapshotDate: 'desc' },
      take: 30, // Last 30 snapshots
    });
  }

  async getDashboardAnalytics(companyId: string) {
    const db = this.prisma.client as any;
    
    // Status distribution
    const equipments = await db.equipment.findMany({
      where: { companyId },
      select: { operationalStatus: true },
    });
    const statusCounts: Record<string, number> = {};
    equipments.forEach((eq: any) => {
      const status = eq.operationalStatus || "unknown";
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });
    const statusDistribution = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

    // Removed mock implementations. In the future, these will be aggregated from real data.
    const maintenanceTrend: any[] = [];
    const downtimeSeries: any[] = [];
    const availabilitySeries: any[] = [];
    const costBreakdown: any[] = [];

    return {
      statusDistribution,
      maintenanceTrend,
      downtimeSeries,
      availabilitySeries,
      costBreakdown,
    };
  }
}

